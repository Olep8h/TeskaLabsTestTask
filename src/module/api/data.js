import axios from 'axios';

const dataApiClient = axios.create({
	baseURL: 'https://devtest.teskalabs.com',
	timeout: 15000,
});

const FULL_DATA_CACHE_TTL_MS = 60 * 1000;
const SEARCH_RESULT_CACHE_TTL_MS = 30 * 1000;
const MAX_SEARCH_CACHE_ENTRIES = 100;

const fullDataCache = {
	rows: null,
	expiresAt: 0,
	inFlight: null,
};

const searchResultCache = new Map();

function now() {
	return Date.now();
}

function createAbortError() {
	const error = new Error('The operation was aborted');
	error.name = 'AbortError';
	error.code = 'ERR_CANCELED';
	return error;
}

function sanitizeParams(params = {}) {
	const sanitized = {};

	for (const [key, value] of Object.entries(params)) {
		if (value === undefined || value === null || value === '') {
			continue;
		}
		sanitized[key] = value;
	}

	return sanitized;
}

function normalizeValue(value) {
	if (value === null || value === undefined) {
		return '';
	}
	return String(value).toLowerCase();
}

function filterRows(rows, query) {
	const normalizedQuery = normalizeValue(query).trim();
	if (!normalizedQuery) {
		return rows;
	}

	return rows.filter((row) => {
		const searchableFields = [row?.username, row?.email, row?.address, row?.id];
		return searchableFields.some((value) => normalizeValue(value).includes(normalizedQuery));
	});
}

function getSortEntries(params = {}) {
	return Object.entries(params)
		.filter(([key, direction]) => key.startsWith('s') && (direction === 'a' || direction === 'd'))
		.sort(([leftKey], [rightKey]) => leftKey.localeCompare(rightKey))
		.map(([key, direction]) => ({
			field: key.slice(1),
			direction,
		}));
}

function sortRows(rows, params) {
	const sortEntries = getSortEntries(params);

	if (sortEntries.length === 0) {
		return rows;
	}

	return [...rows].sort((leftRow, rightRow) => {
		for (const sortEntry of sortEntries) {
			const leftValue = leftRow?.[sortEntry.field];
			const rightValue = rightRow?.[sortEntry.field];

			if (leftValue === rightValue) {
				continue;
			}

			if (leftValue === undefined || leftValue === null) {
				return sortEntry.direction === 'a' ? -1 : 1;
			}
			if (rightValue === undefined || rightValue === null) {
				return sortEntry.direction === 'a' ? 1 : -1;
			}

			const comparison = String(leftValue).localeCompare(String(rightValue), undefined, {
				numeric: true,
				sensitivity: 'base',
			});
			if (comparison !== 0) {
				return sortEntry.direction === 'a' ? comparison : -comparison;
			}
		}

		return 0;
	});
}

function paginateRows(rows, params) {
	const limit = Number(params?.i);
	const page = Number(params?.p) || 1;

	if (!Number.isFinite(limit) || limit <= 0) {
		return rows;
	}

	const startIndex = Math.max((page - 1) * limit, 0);
	return rows.slice(startIndex, startIndex + limit);
}

function buildSearchCacheKey(params = {}) {
	return JSON.stringify({
		f: normalizeValue(params.f).trim(),
		p: Number(params.p) || 1,
		i: Number(params.i) || 0,
		sorts: getSortEntries(params),
	});
}

function pruneSearchResultCache() {
	const currentTime = now();

	for (const [key, value] of searchResultCache.entries()) {
		if (value.expiresAt <= currentTime) {
			searchResultCache.delete(key);
		}
	}

	while (searchResultCache.size > MAX_SEARCH_CACHE_ENTRIES) {
		const oldestKey = searchResultCache.keys().next().value;
		searchResultCache.delete(oldestKey);
	}
}

async function getFullRowsCached(signal) {
	const currentTime = now();

	if (fullDataCache.rows && fullDataCache.expiresAt > currentTime) {
		if (signal?.aborted) {
			throw createAbortError();
		}
		return fullDataCache.rows;
	}

	if (!fullDataCache.inFlight) {
		fullDataCache.inFlight = dataApiClient
			.get('/data')
			.then((response) => {
				const rows = Array.isArray(response?.data?.data) ? response.data.data : [];
				fullDataCache.rows = rows;
				fullDataCache.expiresAt = now() + FULL_DATA_CACHE_TTL_MS;
				return rows;
			})
			.finally(() => {
				fullDataCache.inFlight = null;
			});
	}

	const rows = await fullDataCache.inFlight;
	if (signal?.aborted) {
		throw createAbortError();
	}
	return rows;
}

export async function fetchTableData(params, signal) {
	const sanitizedParams = sanitizeParams(params);
	const hasSearchFilter = normalizeValue(sanitizedParams.f).trim() !== '';

	if (!hasSearchFilter) {
		const response = await dataApiClient.get('/data', {
			params: sanitizedParams,
			signal,
		});

		const payload = response?.data || {};
		return {
			count: Number(payload.count) || 0,
			rows: Array.isArray(payload.data) ? payload.data : [],
		};
	}

	const cacheKey = buildSearchCacheKey(sanitizedParams);
	const cachedResult = searchResultCache.get(cacheKey);
	if (cachedResult && cachedResult.expiresAt > now()) {
		return cachedResult.payload;
	}

	const fullRows = await getFullRowsCached(signal);
	const filteredRows = filterRows(fullRows, sanitizedParams.f);
	const sortedRows = sortRows(filteredRows, sanitizedParams);
	const paginatedRows = paginateRows(sortedRows, sanitizedParams);

	const payload = {
		count: sortedRows.length,
		rows: paginatedRows,
	};

	searchResultCache.set(cacheKey, {
		expiresAt: now() + SEARCH_RESULT_CACHE_TTL_MS,
		payload,
	});
	pruneSearchResultCache();

	return payload;
}

export async function fetchDetailData(id, signal) {
	const response = await dataApiClient.get(`/detail/${id}`, { signal });
	return response?.data || null;
}

export function isCanceledRequest(error) {
	return error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError' || error?.name === 'AbortError';
}

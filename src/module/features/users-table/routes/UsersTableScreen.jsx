import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Container } from 'reactstrap';

import { DataTableCard2, DataTableFilter2 } from 'asab_webui_components';

import { fetchTableData, isCanceledRequest } from '../api/usersData.js';
import { createTableColumns } from '../components/table/columns.jsx';
import { SEARCH_DEBOUNCE_MS } from '../constants/table.js';

export function UsersTableScreen() {
	const { t } = useTranslation();
	const activeRequestRef = useRef(null);
	const debouncedLoaderRef = useRef({
		timerId: null,
		resolvePending: null,
	});

	const buildDetailPath = useCallback((id) => `/detail/${id}`, []);

	const columns = useMemo(() => {
		return createTableColumns({ t, buildDetailPath });
	}, [t, buildDetailPath]);

	const clearPendingDebounce = useCallback(() => {
		if (debouncedLoaderRef.current.timerId) {
			clearTimeout(debouncedLoaderRef.current.timerId);
			debouncedLoaderRef.current.timerId = null;
		}
		if (debouncedLoaderRef.current.resolvePending) {
			debouncedLoaderRef.current.resolvePending(undefined);
			debouncedLoaderRef.current.resolvePending = null;
		}
	}, []);

	const runLoader = useCallback(async (params) => {
		if (activeRequestRef.current) {
			activeRequestRef.current.abort();
		}

		const controller = new AbortController();
		activeRequestRef.current = controller;

		try {
			return await fetchTableData(params, controller.signal);
		} catch (error) {
			if (isCanceledRequest(error)) {
				return undefined;
			}
			throw error;
		}
	}, []);

	const tableLoader = useCallback(({ params }) => {
		const hasSearch = typeof params?.f === 'string' && params.f.trim().length > 0;

		if (!hasSearch) {
			clearPendingDebounce();
			return runLoader(params);
		}

		clearPendingDebounce();

		return new Promise((resolve, reject) => {
			debouncedLoaderRef.current.resolvePending = resolve;
			debouncedLoaderRef.current.timerId = setTimeout(() => {
				debouncedLoaderRef.current.timerId = null;
				debouncedLoaderRef.current.resolvePending = null;
				runLoader(params).then(resolve).catch(reject);
			}, SEARCH_DEBOUNCE_MS);
		});
	}, [clearPendingDebounce, runLoader]);

	useEffect(() => {
		return () => {
			clearPendingDebounce();
			if (activeRequestRef.current) {
				activeRequestRef.current.abort();
			}
		};
	}, [clearPendingDebounce]);

	return (
		<Container fluid className='h-100 py-3'>
			<DataTableCard2
				className='h-100'
				columns={columns}
				loader={tableLoader}
				header={
					<div className='d-flex flex-wrap w-100 align-items-center gap-2'>
						<div className='fw-semibold d-inline-flex align-items-center gap-2 me-auto'>
							<i className='bi bi-table' />
							<span>{t('Training|Users table')}</span>
						</div>
						<div className='ms-auto' style={{ minWidth: 260 }}>
							<DataTableFilter2 />
						</div>
					</div>
				}
			/>
		</Container>
	);
}

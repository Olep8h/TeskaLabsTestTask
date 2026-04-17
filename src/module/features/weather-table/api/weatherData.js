import axios from 'axios';

const weatherApiClient = axios.create({
	baseURL: 'https://api.open-meteo.com/v1',
	timeout: 15000,
});

const geocodingApiClient = axios.create({
	baseURL: 'https://geocoding-api.open-meteo.com/v1',
	timeout: 15000,
});

export const WEATHER_ERROR_CODES = {
	REQUEST_FAILED: 'WEATHER_REQUEST_FAILED',
	TIMEOUT: 'WEATHER_TIMEOUT',
	UNAVAILABLE: 'WEATHER_UNAVAILABLE',
	INVALID_COORDINATES: 'WEATHER_INVALID_COORDINATES',
	LOCATION_NOT_FOUND: 'WEATHER_LOCATION_NOT_FOUND',
};

export const WEATHER_DEFAULT_COORDS = {
	location: 'Prague',
	latitude: 50.0755,
	longitude: 14.4378,
};

export const WEATHER_COORDINATE_LIMITS = {
	latitude: {
		min: -90,
		max: 90,
	},
	longitude: {
		min: -180,
		max: 180,
	},
};

export class WeatherApiError extends Error {
	constructor(code, cause) {
		super(code);
		this.name = 'WeatherApiError';
		this.code = code;
		this.cause = cause;
	}
}

export function isWeatherApiError(error) {
	return error instanceof WeatherApiError;
}

function isValidCoordinateValue(value, min, max) {
	return Number.isFinite(value) && value >= min && value <= max;
}

function normalizeWeatherRequestError(error) {
	if (isWeatherApiError(error)) {
		return error;
	}

	if (!axios.isAxiosError(error)) {
		return new WeatherApiError(WEATHER_ERROR_CODES.REQUEST_FAILED, error);
	}

	if (error.code === 'ECONNABORTED') {
		return new WeatherApiError(WEATHER_ERROR_CODES.TIMEOUT, error);
	}

	const responseStatus = error.response?.status;
	if (responseStatus === 400) {
		return new WeatherApiError(WEATHER_ERROR_CODES.INVALID_COORDINATES, error);
	}

	if (typeof responseStatus === 'number' && responseStatus >= 500) {
		return new WeatherApiError(WEATHER_ERROR_CODES.UNAVAILABLE, error);
	}

	return new WeatherApiError(WEATHER_ERROR_CODES.REQUEST_FAILED, error);
}

export function weatherQueryKey({ latitude, longitude }) {
	return ['weather-forecast', Number(latitude), Number(longitude)];
}

function validateCoordinates(latitude, longitude) {
	if (!isValidCoordinateValue(
		latitude,
		WEATHER_COORDINATE_LIMITS.latitude.min,
		WEATHER_COORDINATE_LIMITS.latitude.max,
	)) {
		throw new WeatherApiError(WEATHER_ERROR_CODES.INVALID_COORDINATES);
	}

	if (!isValidCoordinateValue(
		longitude,
		WEATHER_COORDINATE_LIMITS.longitude.min,
		WEATHER_COORDINATE_LIMITS.longitude.max,
	)) {
		throw new WeatherApiError(WEATHER_ERROR_CODES.INVALID_COORDINATES);
	}
}

function toRows(payload, locationLabel) {
	const time = payload?.hourly?.time || [];
	const temperature = payload?.hourly?.temperature_2m || [];
	const windSpeed = payload?.hourly?.wind_speed_10m || [];
	const weatherCode = payload?.hourly?.weather_code || [];

	return time.map((value, index) => ({
		id: `${value}-${index}`,
		location: locationLabel,
		time: value,
		temperature: temperature[index] ?? null,
		windSpeed: windSpeed[index] ?? null,
		weatherCode: weatherCode[index] ?? null,
	}));
}

export async function fetchWeatherForecast({ latitude, longitude, location }) {
	validateCoordinates(latitude, longitude);

	try {
		const response = await weatherApiClient.get('/forecast', {
			params: {
				latitude,
				longitude,
				hourly: 'temperature_2m,wind_speed_10m,weather_code',
				timezone: 'auto',
				forecast_days: 2,
			},
		});

		const payload = response?.data || {};
		return {
			rows: toRows(payload, location),
			unit: payload?.hourly_units?.temperature_2m || 'degC',
			windUnit: payload?.hourly_units?.wind_speed_10m || 'km/h',
		};
	} catch (error) {
		throw normalizeWeatherRequestError(error);
	}
}

export async function resolveWeatherCoordinatesByLocation(location) {
	const normalizedLocation = String(location || '').trim();
	if (!normalizedLocation) {
		throw new WeatherApiError(WEATHER_ERROR_CODES.LOCATION_NOT_FOUND);
	}

	let response;
	try {
		response = await geocodingApiClient.get('/search', {
			params: {
				name: normalizedLocation,
				count: 1,
				language: 'en',
				format: 'json',
			},
		});
	} catch (error) {
		if (isWeatherApiError(error)) {
			throw error;
		}

		throw normalizeWeatherRequestError(error);
	}

	const result = response?.data?.results?.[0];
	if (!result) {
		throw new WeatherApiError(WEATHER_ERROR_CODES.LOCATION_NOT_FOUND);
	}

	return {
		location: result.name || normalizedLocation,
		latitude: Number(result.latitude),
		longitude: Number(result.longitude),
	};
}


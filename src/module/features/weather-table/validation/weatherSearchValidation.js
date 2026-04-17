import { WEATHER_COORDINATE_LIMITS } from '../api/weatherData.js';

function toTrimmedString(value) {
	return String(value ?? '').trim();
}

function parseCoordinate(value) {
	const trimmed = toTrimmedString(value);
	if (!trimmed) {
		return { hasValue: false, value: null };
	}

	const parsed = Number(trimmed);
	if (!Number.isFinite(parsed)) {
		return { hasValue: true, value: null };
	}

	return { hasValue: true, value: parsed };
}

function validateLatitude(value) {
	const min = WEATHER_COORDINATE_LIMITS.latitude.min;
	const max = WEATHER_COORDINATE_LIMITS.latitude.max;
	return value >= min && value <= max;
}

function validateLongitude(value) {
	const min = WEATHER_COORDINATE_LIMITS.longitude.min;
	const max = WEATHER_COORDINATE_LIMITS.longitude.max;
	return value >= min && value <= max;
}

export function validateWeatherSearchForm(form) {
	const location = toTrimmedString(form?.location);
	const latitude = parseCoordinate(form?.latitude);
	const longitude = parseCoordinate(form?.longitude);
	const hasCoordinates = latitude.hasValue || longitude.hasValue;

	const errors = {
		location: null,
		latitude: null,
		longitude: null,
	};

	if (!location && !hasCoordinates) {
		errors.location = 'Training|Weather validation location or coordinates required';
	}

	if (location && location.length < 2) {
		errors.location = 'Training|Weather validation location too short';
	}

	if (latitude.hasValue && latitude.value === null) {
		errors.latitude = 'Training|Weather validation latitude invalid';
	}

	if (longitude.hasValue && longitude.value === null) {
		errors.longitude = 'Training|Weather validation longitude invalid';
	}

	if (hasCoordinates && !latitude.hasValue) {
		errors.latitude = 'Training|Weather validation latitude missing';
	}

	if (hasCoordinates && !longitude.hasValue) {
		errors.longitude = 'Training|Weather validation longitude missing';
	}

	if (latitude.value !== null && !validateLatitude(latitude.value)) {
		errors.latitude = 'Training|Weather validation latitude range';
	}

	if (longitude.value !== null && !validateLongitude(longitude.value)) {
		errors.longitude = 'Training|Weather validation longitude range';
	}

	const isValid = !errors.location && !errors.latitude && !errors.longitude;

	return {
		isValid,
		errors,
		values: {
			location,
			latitude: latitude.value,
			longitude: longitude.value,
			hasCoordinates,
		},
	};
}


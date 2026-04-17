import { WEATHER_ERROR_CODES, isWeatherApiError } from '../api/weatherData.js';

export function getWeatherErrorTranslationKey(error) {
	if (!isWeatherApiError(error)) {
		return 'Training|Weather load failed';
	}

	switch (error.code) {
		case WEATHER_ERROR_CODES.LOCATION_NOT_FOUND:
			return 'Training|Weather validation location not found';
		case WEATHER_ERROR_CODES.INVALID_COORDINATES:
			return 'Training|Weather validation coordinates invalid';
		case WEATHER_ERROR_CODES.TIMEOUT:
			return 'Training|Weather request timeout';
		case WEATHER_ERROR_CODES.UNAVAILABLE:
			return 'Training|Weather service unavailable';
		default:
			return 'Training|Weather load failed';
	}
}


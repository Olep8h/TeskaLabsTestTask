import { useState, useTransition } from 'react';

import {
	WEATHER_DEFAULT_COORDS,
	resolveWeatherCoordinatesByLocation,
} from '../api/weatherData.js';
import { validateWeatherSearchForm } from '../validation/weatherSearchValidation.js';

const DEFAULT_FORM = {
	location: WEATHER_DEFAULT_COORDS.location,
	latitude: String(WEATHER_DEFAULT_COORDS.latitude),
	longitude: String(WEATHER_DEFAULT_COORDS.longitude),
};

const DEFAULT_QUERY_PARAMS = {
	location: WEATHER_DEFAULT_COORDS.location,
	latitude: WEATHER_DEFAULT_COORDS.latitude,
	longitude: WEATHER_DEFAULT_COORDS.longitude,
};

export function useWeatherSearchForm() {
	const [isTransitionPending, startTransition] = useTransition();
	const [form, setForm] = useState(DEFAULT_FORM);
	const [fieldErrors, setFieldErrors] = useState({
		location: null,
		latitude: null,
		longitude: null,
	});
	const [queryParams, setQueryParams] = useState(DEFAULT_QUERY_PARAMS);

	const clearErrors = () => {
		setFieldErrors({
			location: null,
			latitude: null,
			longitude: null,
		});
	};

	const onInputChange = (event) => {
		const { name, value } = event.target;
		setForm((current) => ({
			...current,
			[name]: value,
		}));
	};

	const submitSearch = async () => {
		const validation = validateWeatherSearchForm(form);
		if (!validation.isValid) {
			setFieldErrors(validation.errors);
			return false;
		}

		clearErrors();
		const values = validation.values;
		let nextParams;

		if (values.location) {
			nextParams = await resolveWeatherCoordinatesByLocation(values.location);
			setForm((current) => ({
				...current,
				location: nextParams.location,
				latitude: String(nextParams.latitude),
				longitude: String(nextParams.longitude),
			}));
		} else {
			nextParams = {
				location: WEATHER_DEFAULT_COORDS.location,
				latitude: values.latitude,
				longitude: values.longitude,
			};
		}

		startTransition(() => {
			setQueryParams(nextParams);
		});

		return true;
	};

	return {
		form,
		fieldErrors,
		queryParams,
		isTransitionPending,
		onInputChange,
		submitSearch,
	};
}


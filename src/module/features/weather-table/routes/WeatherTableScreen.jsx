import React, { useDeferredValue, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';

import {
	fetchWeatherForecast,
	weatherQueryKey,
} from '../api/weatherData.js';
import { createWeatherColumns } from '../components/table/columns.jsx';
import { WeatherDataTable } from '../components/table/WeatherDataTable.jsx';
import { WeatherLoadingState } from '../components/loading/WeatherLoadingState.jsx';
import { WeatherErrorState } from '../components/errors/WeatherErrorState.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { WeatherSearchForm } from '../components/forms/WeatherSearchForm.jsx';
import { useWeatherSearchForm } from '../hooks/useWeatherSearchForm.js';
import { getWeatherErrorTranslationKey } from '../errors/weatherErrorMessages.js';

export function WeatherTableScreen() {
	const { t } = useTranslation();
	const [submitError, setSubmitError] = useState(null);
	const {
		form,
		fieldErrors,
		queryParams,
		isTransitionPending,
		onInputChange,
		submitSearch,
	} = useWeatherSearchForm();

	const weatherQuery = useQuery({
		queryKey: weatherQueryKey(queryParams),
		queryFn: () => fetchWeatherForecast(queryParams),
		staleTime: 5 * 60 * 1000,
	});

	const columns = useMemo(() => {
		return createWeatherColumns({
			t,
			temperatureUnit: weatherQuery.data?.unit || 'degC',
			windSpeedUnit: weatherQuery.data?.windUnit || 'km/h',
		});
	}, [t, weatherQuery.data?.unit, weatherQuery.data?.windUnit]);

	const onSubmit = async (event) => {
		event.preventDefault();
		setSubmitError(null);

		try {
			await submitSearch();
		} catch (error) {
			setSubmitError(getWeatherErrorTranslationKey(error));
		}
	};

	const weatherRows = weatherQuery.data?.rows || [];
	const deferredRows = useDeferredValue(weatherRows);
	const isRowsDeferred = deferredRows !== weatherRows;
	const weatherErrorKey = weatherQuery.isError
		? getWeatherErrorTranslationKey(weatherQuery.error)
		: null;

	return (
		<div className='h-full px-3 py-3'>
			<Card className='flex h-full min-h-0 flex-col overflow-hidden'>
				<CardHeader>
					<CardTitle className='inline-flex items-center gap-2 text-base md:text-lg'>
						<i className='bi bi-cloud-sun' />
						<span>{t('Training|Weather table')}</span>
					</CardTitle>
					<CardDescription>{t('Training|Weather subtitle')}</CardDescription>
				</CardHeader>
				<CardContent className='flex min-h-0 flex-1 flex-col gap-3'>
					<WeatherSearchForm
						t={t}
						form={form}
						errors={fieldErrors}
						isSubmitting={isTransitionPending || weatherQuery.isFetching}
						onInputChange={onInputChange}
						onSubmit={onSubmit}
					/>

					{submitError && (
						<WeatherErrorState messageKey={submitError} />
					)}

					{weatherQuery.isLoading && (
						<WeatherLoadingState />
					)}

					{weatherQuery.isError && (
						<WeatherErrorState messageKey={weatherErrorKey || 'Training|Weather load failed'} />
					)}

					{!weatherQuery.isLoading && !weatherQuery.isError && (
						<div className='min-h-0 flex-1'>
							{isRowsDeferred && (
								<p className='mb-2 text-xs text-muted-foreground'>
									{t('Training|Weather table updating')}
								</p>
							)}
							<WeatherDataTable
								className='h-full'
								rows={deferredRows}
								columns={columns}
								emptyMessage={t('Training|No weather data')}
								isUpdating={isRowsDeferred}
							/>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}


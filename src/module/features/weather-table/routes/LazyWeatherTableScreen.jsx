import React, { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { Container, Spinner } from 'reactstrap';

const WeatherTableScreen = lazy(async () => {
	const module = await import('./WeatherTableScreen.jsx');
	return { default: module.WeatherTableScreen };
});

function WeatherFallback() {
	const { t } = useTranslation();

	return (
		<Container fluid className='h-100 py-3 d-flex align-items-center justify-content-center gap-2'>
			<Spinner size='sm' />
			<span>{t('Training|Loading weather')}</span>
		</Container>
	);
}

export function LazyWeatherTableScreen() {
	return (
		<Suspense fallback={<WeatherFallback />}>
			<WeatherTableScreen />
		</Suspense>
	);
}


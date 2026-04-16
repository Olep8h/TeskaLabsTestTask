import React, { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { Container, Spinner } from 'reactstrap';

const DetailScreen = lazy(async () => {
	const module = await import('./DetailScreen.jsx');
	return { default: module.DetailScreen };
});

function DetailFallback() {
	const { t } = useTranslation();

	return (
		<Container fluid className='h-100 py-3 d-flex align-items-center gap-2'>
			<Spinner size='sm' />
			<span>{t('Training|Loading detail')}</span>
		</Container>
	);
}

export function LazyDetailScreen() {
	return (
		<Suspense fallback={<DetailFallback />}>
			<DetailScreen />
		</Suspense>
	);
}

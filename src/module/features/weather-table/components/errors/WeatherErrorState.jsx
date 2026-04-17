import React from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function WeatherErrorState({ messageKey }) {
	const { t } = useTranslation();

	return (
		<Alert variant='destructive'>
			<AlertTitle>{t('General|Something went wrong')}</AlertTitle>
			<AlertDescription>{t(messageKey)}</AlertDescription>
		</Alert>
	);
}


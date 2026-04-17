import React from 'react';
import { useTranslation } from 'react-i18next';

import { Skeleton } from '@/components/ui/skeleton';

export function WeatherLoadingState() {
	const { t } = useTranslation();

	return (
		<div className='flex min-h-0 flex-1 items-center justify-center'>
			<div className='w-full max-w-2xl space-y-2'>
				<p className='mb-2 text-center text-sm text-muted-foreground'>
					{t('Training|Loading weather')}
				</p>
				<Skeleton className='h-10 w-full' />
				<Skeleton className='h-10 w-full' />
				<Skeleton className='h-10 w-full' />
			</div>
		</div>
	);
}


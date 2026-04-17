import React from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

function FieldError({ message }) {
	if (!message) {
		return null;
	}

	return <p className='text-xs text-destructive'>{message}</p>;
}

export function WeatherSearchForm({
	t,
	form,
	errors,
	isSubmitting,
	onInputChange,
	onSubmit,
}) {
	return (
		<form onSubmit={onSubmit} className='shrink-0 flex flex-wrap items-start gap-2'>
			<div className='w-full max-w-[220px]'>
				<Input
					name='location'
					value={form.location}
					onChange={onInputChange}
					placeholder={t('Training|Location')}
					autoComplete='off'
				/>
				<FieldError message={errors.location ? t(errors.location) : null} />
			</div>
			<div className='w-full max-w-[180px]'>
				<Input
					name='latitude'
					type='number'
					step='any'
					value={form.latitude}
					onChange={onInputChange}
					placeholder={t('Training|Latitude')}
				/>
				<FieldError message={errors.latitude ? t(errors.latitude) : null} />
			</div>
			<div className='w-full max-w-[180px]'>
				<Input
					name='longitude'
					type='number'
					step='any'
					value={form.longitude}
					onChange={onInputChange}
					placeholder={t('Training|Longitude')}
				/>
				<FieldError message={errors.longitude ? t(errors.longitude) : null} />
			</div>
			<Button type='submit' className='inline-flex items-center gap-2' disabled={isSubmitting}>
				<i className='bi bi-search' />
				<span>{isSubmitting ? t('Training|Weather resolving location') : t('Training|Load weather')}</span>
			</Button>
		</form>
	);
}


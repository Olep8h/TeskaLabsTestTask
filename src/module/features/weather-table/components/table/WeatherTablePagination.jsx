import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';

export function WeatherTablePagination({ table, isDisabled }) {
	const { t } = useTranslation();
	const pageCount = Math.max(table.getPageCount(), 1);

	return (
		<div className='mt-3 flex min-h-9 items-center justify-end gap-2'>
			<span className='text-sm text-muted-foreground'>
				{t('General|Page')} {table.getState().pagination.pageIndex + 1} {t('General|of')} {pageCount}
			</span>
			<Button
				type='button'
				variant='outline'
				size='sm'
				onClick={() => table.previousPage()}
				disabled={!table.getCanPreviousPage() || isDisabled}
			>
				{t('Training|Previous')}
			</Button>
			<Button
				type='button'
				variant='outline'
				size='sm'
				onClick={() => table.nextPage()}
				disabled={!table.getCanNextPage() || isDisabled}
			>
				{t('Training|Next')}
			</Button>
		</div>
	);
}


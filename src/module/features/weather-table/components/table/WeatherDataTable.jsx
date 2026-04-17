import React, { useEffect } from 'react';
import {
	flexRender,
	getCoreRowModel,
	getPaginationRowModel,
	useReactTable,
} from '@tanstack/react-table';

import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { WeatherTablePagination } from './WeatherTablePagination.jsx';

export function WeatherDataTable({ rows, columns, emptyMessage, className, isUpdating }) {
	const safeRows = Array.isArray(rows) ? rows : [];
	const safeColumns = Array.isArray(columns) ? columns : [];

	const table = useReactTable({
		data: safeRows,
		columns: safeColumns,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		initialState: {
			pagination: {
				pageIndex: 0,
				pageSize: 20,
			},
		},
	});

	useEffect(() => {
		table.setPageIndex(0);
	}, [safeRows.length, table]);

	const renderFallbackValue = (cell) => {
		const value = cell.getValue();

		if (value === null || value === undefined || value === '') {
			return '-';
		}

		if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
			return String(value);
		}

		return '-';
	};

	return (
		<div className={cn('flex h-full min-h-0 flex-col', className)}>
			<div className='flex-1 overflow-auto rounded-md border'>
				<Table>
					<TableHeader>
						{table.getHeaderGroups().map((headerGroup) => (
							<TableRow key={headerGroup.id}>
								{headerGroup.headers.map((header) => (
									<TableHead key={header.id}>
										{header.isPlaceholder
											? null
											: flexRender(header.column.columnDef.header, header.getContext())}
									</TableHead>
								))}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{table.getRowModel().rows.length > 0 ? (
							table.getRowModel().rows.map((row) => (
								<TableRow key={row.id}>
									{row.getVisibleCells().map((cell) => (
										<TableCell key={cell.id}>
											{flexRender(cell.column.columnDef.cell, cell.getContext()) ?? renderFallbackValue(cell)}
										</TableCell>
									))}
								</TableRow>
							))
						) : (
							<TableRow>
								<TableCell colSpan={safeColumns.length || 1} className='h-20 text-center text-muted-foreground'>
									{emptyMessage}
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
			</div>

			<WeatherTablePagination table={table} isDisabled={safeRows.length === 0 || isUpdating} />
		</div>
	);
}


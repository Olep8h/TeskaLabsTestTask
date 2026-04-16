import React from 'react';

import { UsernameCell } from './cells/UsernameCell.jsx';
import { DetailLinkCell } from './cells/DetailLinkCell.jsx';
import { CreatedAtCell, LastSignInCell } from './cells/TimestampCells.jsx';

function ColumnHeader({ iconClassName, label }) {
	return (
		<span className='d-inline-flex align-items-center gap-1'>
			<i className={iconClassName} />
			<span>{label}</span>
		</span>
	);
}

export function createTableColumns({ t, buildDetailPath }) {
	return [
		{
			title: <ColumnHeader iconClassName='bi bi-person' label={t('Training|Username')} />,
			sort: 'username',
			render: ({ row }) => (
				<UsernameCell row={row} to={buildDetailPath(row.id)} />
			),
		},
		{
			title: <ColumnHeader iconClassName='bi bi-envelope' label={t('Training|Email')} />,
			sort: 'email',
			render: ({ row }) => row?.email || '-',
		},
		{
			title: <ColumnHeader iconClassName='bi bi-geo-alt' label={t('Training|Address')} />,
			sort: 'address',
			render: ({ row }) => row?.address || '-',
		},
		{
			title: <ColumnHeader iconClassName='bi bi-calendar-event' label={t('Training|Created')} />,
			sort: 'created',
			render: ({ row }) => <CreatedAtCell value={row?.created} />,
		},
		{
			title: <ColumnHeader iconClassName='bi bi-clock-history' label={t('Training|Last sign in')} />,
			sort: 'last_sign_in',
			render: ({ row }) => <LastSignInCell value={row?.last_sign_in} />,
		},
		{
			title: <ColumnHeader iconClassName='bi bi-box-arrow-up-right' label={t('Training|Detail')} />,
			thStyle: { width: '80px' },
			tdStyle: { width: '80px' },
			render: ({ row }) => (
				<DetailLinkCell
					to={buildDetailPath(row.id)}
					title={t('Training|Open detail')}
				/>
			),
		},
	];
}

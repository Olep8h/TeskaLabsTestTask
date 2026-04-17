import React from 'react';
import { Link } from 'react-router';

export function UsernameCell({ row, to }) {
	if (!row?.username) {
		return <span>-</span>;
	}

	return (
		<Link
			to={to}
			title={`ID: ${row.id}`}
			className='text-decoration-none'
		>
			{row.username}
		</Link>
	);
}


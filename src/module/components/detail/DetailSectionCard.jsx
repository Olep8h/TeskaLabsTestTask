import React from 'react';
import { Card, CardBody, CardHeader } from 'reactstrap';

import { DetailFieldRow } from './DetailFieldRow.jsx';

export function DetailSectionCard({ iconClassName, title, rows }) {
	if (!rows || rows.length === 0) {
		return null;
	}

	return (
		<Card>
			<CardHeader className='fw-semibold d-flex align-items-center gap-2'>
				{iconClassName ? <i className={iconClassName} /> : null}
				<span>{title}</span>
			</CardHeader>
			<CardBody>
				{rows.map((row) => (
					<DetailFieldRow
						key={row.key}
						iconClassName={row.iconClassName}
						label={row.label}
						value={row.value}
					/>
				))}
			</CardBody>
		</Card>
	);
}


import React from 'react';
import { Col, Row } from 'reactstrap';

export function DetailFieldRow({ iconClassName, label, value }) {
	return (
		<Row className='py-2 border-bottom align-items-start'>
			<Col md='4' className='fw-semibold d-flex align-items-center gap-2'>
				{iconClassName ? <i className={iconClassName} /> : null}
				<span>{label}</span>
			</Col>
			<Col md='8'>{value ?? '-'}</Col>
		</Row>
	);
}


import React from 'react';
import { Link } from 'react-router';

export function DetailLinkCell({ to, title }) {
	return (
		<Link to={to} title={title} className='text-decoration-none'>
			<i className='bi bi-box-arrow-up-right' />
		</Link>
	);
}


import React from 'react';

import { DateTime, DateTimeRelative } from 'asab_webui_components';

export function getFieldValue(key, value) {
	if (key === 'created') {
		return <DateTime value={value} />;
	}
	if (key === 'last_sign_in') {
		return <DateTimeRelative value={value} addSuffix />;
	}
	if (value === null || value === undefined || value === '') {
		return '-';
	}
	if (typeof value === 'object') {
		return <pre className='mb-0'>{JSON.stringify(value, null, 2)}</pre>;
	}
	return String(value);
}


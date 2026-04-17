import React from 'react';
import { DateTime, DateTimeRelative } from 'asab_webui_components';

export function CreatedAtCell({ value }) {
	return <DateTime value={value} />;
}

export function LastSignInCell({ value }) {
	return <DateTimeRelative value={value} addSuffix />;
}


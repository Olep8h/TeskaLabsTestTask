import { FIELD_META } from '../constants/fieldMeta.js';
import { getFieldValue } from './getFieldValue.jsx';

function humanizeFieldKey(key) {
	return key
		.split('_')
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join(' ');
}

export function createFieldRow({ key, value, t }) {
	const fieldMeta = FIELD_META[key] || {};
	return {
		key,
		label: fieldMeta.labelKey ? t(fieldMeta.labelKey) : humanizeFieldKey(key),
		iconClassName: fieldMeta.iconClassName,
		value: getFieldValue(key, value),
	};
}


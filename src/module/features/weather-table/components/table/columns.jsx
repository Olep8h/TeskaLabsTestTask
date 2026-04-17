import { format } from 'date-fns';

function formatDateTime(value) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		return value;
	}
	return format(date, 'yyyy-MM-dd HH:mm');
}

export function createWeatherColumns({ t, temperatureUnit, windSpeedUnit }) {
	return [
		{
			accessorKey: 'location',
			header: t('Training|Weather location'),
		},
		{
			accessorKey: 'time',
			header: t('Training|Date and time'),
			cell: ({ row }) => formatDateTime(row.original.time),
		},
		{
			accessorKey: 'temperature',
			header: `${t('Training|Temperature')} (${temperatureUnit})`,
			cell: ({ row }) => row.original.temperature ?? '-',
		},
		{
			accessorKey: 'windSpeed',
			header: `${t('Training|Wind speed')} (${windSpeedUnit})`,
			cell: ({ row }) => row.original.windSpeed ?? '-',
		},
		{
			accessorKey: 'weatherCode',
			header: t('Training|Weather code'),
			cell: ({ row }) => row.original.weatherCode ?? '-',
		},
	];
}


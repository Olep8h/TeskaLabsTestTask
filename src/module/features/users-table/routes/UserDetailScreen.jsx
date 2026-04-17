import React, { useDeferredValue, useEffect, useMemo, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Alert, Button, Col, Container, Row, Spinner } from 'reactstrap';

import { fetchDetailData, isCanceledRequest } from '../api/usersData.js';
import { DetailSectionCard } from '../components/detail/DetailSectionCard.jsx';
import { SECTION_CONFIG } from '../detail/constants/sectionConfig.js';
import { createFieldRow } from '../detail/helpers/createFieldRow.js';

export function UserDetailScreen() {
	const { t } = useTranslation();
	const { id } = useParams();
	const [isPending, startTransition] = useTransition();

	const [detail, setDetail] = useState(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		const controller = new AbortController();

		async function loadDetail() {
			setIsLoading(true);
			setError(null);
			try {
				const data = await fetchDetailData(id, controller.signal);
				startTransition(() => {
					setDetail(data);
				});
			} catch (e) {
				if (!isCanceledRequest(e)) {
					setError(e);
				}
			} finally {
				setIsLoading(false);
			}
		}

		loadDetail();

		return () => controller.abort();
	}, [id]);

	const deferredDetail = useDeferredValue(detail);
	const detailSections = useMemo(() => {
		if (!deferredDetail || typeof deferredDetail !== 'object') {
			return [];
		}

		const usedKeys = new Set();
		const mappedSections = SECTION_CONFIG.map((section) => {
			const rows = section.fields
				.filter((fieldKey) => Object.prototype.hasOwnProperty.call(deferredDetail, fieldKey))
				.map((fieldKey) => {
					usedKeys.add(fieldKey);
					return createFieldRow({
						key: fieldKey,
						value: deferredDetail[fieldKey],
						t,
					});
				});

			if (rows.length === 0) {
				return null;
			}

			return {
				id: section.id,
				title: t(section.titleKey),
				iconClassName: section.iconClassName,
				rows,
			};
		}).filter(Boolean);

		const extraRows = Object.keys(deferredDetail)
			.filter((fieldKey) => !usedKeys.has(fieldKey))
			.map((fieldKey) => createFieldRow({
				key: fieldKey,
				value: deferredDetail[fieldKey],
				t,
			}));

		if (extraRows.length > 0) {
			mappedSections.push({
				id: 'additional',
				title: t('Training|Additional information'),
				iconClassName: 'bi bi-info-circle',
				rows: extraRows,
			});
		}

		return mappedSections;
	}, [deferredDetail, t]);

	const isBusy = isLoading || isPending;

	return (
		<Container fluid className='h-100 py-3'>
			<div className='d-flex align-items-center mb-3'>
				<Button tag={Link} to='/' color='outline-secondary' size='sm'>
					<i className='bi bi-arrow-left me-1' />
					{t('General|Back')}
				</Button>
			</div>

			{isBusy && (
				<div className='d-flex align-items-center gap-2 mb-3'>
					<Spinner size='sm' />
					<span>{t('Training|Loading detail')}</span>
				</div>
			)}

			{!isBusy && error && (
				<Alert color='danger'>
					{t('General|There was an issue processing a request')}
				</Alert>
			)}

			{!isBusy && !error && detailSections.length === 0 && (
				<Alert color='warning'>{t('General|No data')}</Alert>
			)}

			{!isBusy && !error && detailSections.length > 0 && (
				<Row className='g-3'>
					{detailSections.map((section) => (
						<Col key={section.id} lg='6' md='12'>
							<DetailSectionCard
								title={section.title}
								iconClassName={section.iconClassName}
								rows={section.rows}
							/>
						</Col>
					))}
				</Row>
			)}
		</Container>
	);
}

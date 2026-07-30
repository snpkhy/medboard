'use client';

import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import { CircularProgress } from '@mui/material';
import React, { useEffect, useState } from 'react';

import { type JobDetail } from '@medboard/shared-types';

import { useI18n } from '../../../../i18n/I18nProvider';
import { fetchJob } from '../../../../lib/api/jobs';
import { EmptyState } from '../../../../ui-kit';
import { AppHeader } from '../../../../widgets/AppHeader';
import { JobForm } from '../../../../widgets/JobForm';
import { RoleGuard } from '../../../../widgets/RoleGuard';

import { ClosedAlert, EditContainer, LoaderBox } from './styled';

function EditJobPageContent({ id }: { id: string }) {
  const { t } = useI18n();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const loadJob = async () => {
      const data = await fetchJob(id);
      if (!cancelled) {
        setJob(data);
        setLoading(false);
      }
    };
    loadJob();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <>
        <AppHeader />
        <LoaderBox>
          <CircularProgress color="primary" />
        </LoaderBox>
      </>
    );
  }

  if (!job) {
    return (
      <>
        <AppHeader />
        <EditContainer maxWidth="lg">
          <EmptyState
            icon={<SearchOffRoundedIcon />}
            title={t('jobForm.jobNotFound')}
            description={t('jobForm.jobNotFoundDesc')}
            actionLabel={t('jobForm.backToDashboard')}
            actionHref="/dashboard"
          />
        </EditContainer>
      </>
    );
  }

  if (job.status === 'CLOSED' || job.status === 'ARCHIVED') {
    return (
      <>
        <AppHeader />
        <EditContainer maxWidth="lg">
          <ClosedAlert severity="warning">
            {t('jobForm.cannotEdit', {
              status:
                job.status === 'CLOSED' ? t('jobForm.closedStatus') : t('jobForm.archivedStatus'),
            })}
          </ClosedAlert>
        </EditContainer>
      </>
    );
  }

  return (
    <>
      <AppHeader />
      <JobForm mode="edit" initial={job} />
    </>
  );
}

export default function EditJobPage({ params }: { params: { id: string } }) {
  return (
    <RoleGuard allowedRole="EMPLOYER">
      <EditJobPageContent id={params.id} />
    </RoleGuard>
  );
}

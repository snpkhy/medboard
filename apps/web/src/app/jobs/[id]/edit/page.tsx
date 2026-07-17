'use client';

import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import { CircularProgress } from '@mui/material';
import React, { useEffect, useState } from 'react';

import { type JobDetail } from '@medboard/shared-types';

import { fetchJob } from '../../../../lib/api/jobs';
import { EmptyState } from '../../../../ui-kit';
import { AppHeader } from '../../../../widgets/AppHeader';
import { JobForm } from '../../../../widgets/JobForm';
import { RoleGuard } from '../../../../widgets/RoleGuard';

import { ClosedAlert, EditContainer, LoaderBox } from './styled';

function EditJobPageContent({ id }: { id: string }) {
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
            title="Job not found"
            description="This job doesn't exist or is no longer available."
            actionLabel="Back to dashboard"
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
            This job is {job.status === 'CLOSED' ? 'closed' : 'archived'} and can no longer be
            edited.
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

'use client';

import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import { Alert, Box, CircularProgress, Container } from '@mui/material';
import React, { useEffect, useState } from 'react';

import { type JobDetail } from '@medboard/shared-types';

import { RoleGuard } from '../../../../components/auth/RoleGuard';
import { JobForm } from '../../../../components/jobs/JobForm';
import { AppHeader } from '../../../../components/layout/AppHeader';
import { EmptyState } from '../../../../components/ui/EmptyState';
import { fetchJob } from '../../../../lib/api/jobs';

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
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress color="primary" />
        </Box>
      </>
    );
  }

  if (!job) {
    return (
      <>
        <AppHeader />
        <Container maxWidth="lg" sx={{ py: 6 }}>
          <EmptyState
            icon={<SearchOffRoundedIcon />}
            title="Job not found"
            description="This job doesn't exist or is no longer available."
            actionLabel="Back to dashboard"
            actionHref="/dashboard"
          />
        </Container>
      </>
    );
  }

  if (job.status === 'CLOSED' || job.status === 'ARCHIVED') {
    return (
      <>
        <AppHeader />
        <Container maxWidth="lg" sx={{ py: 6 }}>
          <Alert severity="warning" sx={{ borderRadius: 3, fontWeight: 600 }}>
            This job is {job.status === 'CLOSED' ? 'closed' : 'archived'} and can no longer be
            edited.
          </Alert>
        </Container>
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

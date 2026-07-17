'use client';

import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { CircularProgress, Dialog } from '@mui/material';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

import { useAuth } from '../../application/auth/useAuth';
import { useI18n } from '../../i18n/I18nProvider';
import { applyToJob, checkMyApplicationStatus } from '../../lib/api/applications';
import { getErrorMessage } from '../../lib/errors';

import {
  AppliedButton,
  ApplyButton,
  CancelButton,
  CoverLetterDialogActions,
  CoverLetterDialogContent,
  CoverLetterDialogTitle,
  CoverLetterField,
  DialogHint,
  LoadingBox,
  SubmitButton,
} from './styled';

interface ApplySectionProps {
  jobId: string;
}

export function ApplySection({ jobId }: ApplySectionProps) {
  const { t } = useI18n();
  const router = useRouter();
  const { role, isAuthenticated, loading: authLoading } = useAuth();
  const [hasApplied, setHasApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || role !== 'DOCTOR') {
      setLoading(false);
      return;
    }

    checkMyApplicationStatus(jobId)
      .then(({ hasApplied }) => {
        setHasApplied(hasApplied);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [jobId, isAuthenticated, role, authLoading]);

  if (authLoading || loading) {
    return (
      <LoadingBox>
        <CircularProgress size={24} color="primary" />
      </LoadingBox>
    );
  }

  if (role === 'EMPLOYER') {
    return null;
  }

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      router.push(`/login?next=/jobs/${jobId}`);
      return;
    }
    setDialogOpen(true);
  };

  const handleClose = () => {
    setDialogOpen(false);
    setCoverLetter('');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await applyToJob(jobId, coverLetter || undefined);
      setHasApplied(true);
      setDialogOpen(false);
    } catch (err: unknown) {
      console.error(err);
      setError(getErrorMessage(err, t('jobs.applyError')));
    } finally {
      setSubmitting(false);
    }
  };

  if (hasApplied) {
    return (
      <AppliedButton
        variant="contained"
        disabled
        fullWidth
        size="large"
        startIcon={<CheckCircleOutlineRoundedIcon />}
      >
        {t('jobs.applicationSubmitted')}
      </AppliedButton>
    );
  }

  return (
    <>
      <ApplyButton
        variant="contained"
        color="primary"
        fullWidth
        size="large"
        onClick={handleApplyClick}
      >
        {t('jobs.apply')}
      </ApplyButton>

      <Dialog open={dialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
        <CoverLetterDialogTitle>{t('jobs.coverLetter')}</CoverLetterDialogTitle>
        <form onSubmit={handleSubmit}>
          <CoverLetterDialogContent>
            <DialogHint variant="body2" color="text.secondary">
              {t('jobs.coverLetterHint')}
            </DialogHint>
            <CoverLetterField
              autoFocus
              multiline
              rows={5}
              placeholder={t('jobs.coverLetterPlaceholder')}
              fullWidth
              variant="outlined"
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              disabled={submitting}
              error={!!error}
              helperText={error}
            />
          </CoverLetterDialogContent>
          <CoverLetterDialogActions>
            <CancelButton onClick={handleClose} disabled={submitting} variant="outlined">
              {t('common.cancel')}
            </CancelButton>
            <SubmitButton type="submit" disabled={submitting} variant="contained">
              {submitting ? t('jobs.submitting') : t('jobs.submitApplication')}
            </SubmitButton>
          </CoverLetterDialogActions>
        </form>
      </Dialog>
    </>
  );
}

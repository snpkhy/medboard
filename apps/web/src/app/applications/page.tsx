'use client';

import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import LaunchIcon from '@mui/icons-material/Launch';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogContentText,
  Stack,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';

import { useI18n } from '../../i18n/I18nProvider';
import {
  type ApplicationView,
  fetchMyApplications,
  withdrawApplication,
} from '../../lib/api/applications';
import { startConversation } from '../../lib/api/chats';
import { getErrorMessage } from '../../lib/errors';
import { getAppStatusStyle } from '../../lib/format';
import { EmptyState } from '../../ui-kit/EmptyState';
import { useToast } from '../../ui-kit/SnackbarProvider';
import { AppHeader } from '../../widgets/AppHeader';
import { RoleGuard } from '../../widgets/RoleGuard';

import {
  ApplicationCard,
  ApplicationCardContent,
  CardDivider,
  CardHeaderRow,
  CardSkeleton,
  ErrorAlert,
  JobTitleLink,
  MetaChip,
  MetaChipRow,
  PageContainer,
  PageIntro,
  PageTitle,
  PillButton,
  StatusChip,
  TitleBlock,
  WithdrawDialogActions,
  WithdrawDialogTitle,
} from './styled';

function DoctorApplicationsContent() {
  const { t } = useI18n();
  const router = useRouter();
  const { toast } = useToast();
  const [applications, setApplications] = useState<ApplicationView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<string | null>(null);

  const loadApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchMyApplications();
      setApplications(data);
    } catch (err) {
      console.error('Failed to load applications:', err);
      setError(getErrorMessage(err, t('applications.loadFailed')));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleOpenChat = async (id: string) => {
    try {
      setActionLoading(`chat-${id}`);
      const conversationId = await startConversation(id);
      router.push(`/messages/${conversationId}`);
    } catch (err) {
      console.error('Failed to open conversation:', err);
      toast(getErrorMessage(err, t('applications.openChatFailed')), 'error');
      setActionLoading(null);
    }
  };

  const handleWithdraw = async (id: string) => {
    setWithdrawTarget(null);
    try {
      setActionLoading(id);
      await withdrawApplication(id);
      await loadApplications();
      toast(t('applications.withdrawn'), 'success');
    } catch (err) {
      console.error('Failed to withdraw application:', err);
      toast(getErrorMessage(err, t('applications.withdrawFailed')), 'error');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <>
      <AppHeader />
      <PageContainer maxWidth="md">
        <PageIntro>
          <PageTitle variant="h4" fontWeight={850}>
            {t('applications.title')}
          </PageTitle>
          <Typography variant="body1" color="text.secondary">
            {t('applications.intro')}
          </Typography>
        </PageIntro>

        {loading ? (
          <Stack spacing={3}>
            <CardSkeleton variant="rounded" height={190} />
            <CardSkeleton variant="rounded" height={190} />
          </Stack>
        ) : error ? (
          <ErrorAlert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={loadApplications}>
                {t('common.retry')}
              </Button>
            }
          >
            {error}
          </ErrorAlert>
        ) : applications.length === 0 ? (
          <EmptyState
            icon={<WorkOutlineIcon />}
            title={t('applications.emptyTitle')}
            description={t('applications.emptyDesc')}
            actionLabel={t('applications.browseJobs')}
            actionHref="/jobs"
          />
        ) : (
          <Stack spacing={3}>
            {applications.map((app) => {
              const job = app.job || {};
              const stat = getAppStatusStyle(app.status);
              const isWithdrawing = actionLoading === app.id;
              const isWithdrawDisabled = ['OFFER', 'REJECTED', 'WITHDRAWN'].includes(app.status);

              return (
                <ApplicationCard key={app.id} variant="outlined">
                  <ApplicationCardContent>
                    <CardHeaderRow
                      direction={{ xs: 'column', sm: 'row' }}
                      justifyContent="space-between"
                      alignItems={{ xs: 'flex-start', sm: 'center' }}
                      gap={2}
                    >
                      <TitleBlock>
                        <JobTitleLink
                          component={Link}
                          href={`/jobs/${job.id}`}
                          variant="h6"
                          fontWeight={800}
                          color="primary.dark"
                        >
                          {job.title}
                          <LaunchIcon />
                        </JobTitleLink>
                        <Typography variant="body2" color="text.secondary" fontWeight={650}>
                          {job.employerName || t('jobs.medicalEmployer')}
                        </Typography>
                      </TitleBlock>
                      <StatusChip label={stat.label} color={stat.color} />
                    </CardHeaderRow>

                    <MetaChipRow direction="row" spacing={1} useFlexGap flexWrap="wrap">
                      {(job.city || job.country) && (
                        <MetaChip
                          icon={<LocationOnOutlinedIcon />}
                          label={[job.city, job.country].filter(Boolean).join(', ')}
                          size="small"
                          variant="outlined"
                        />
                      )}
                      <MetaChip
                        label={t('applications.appliedOn', {
                          date: new Date(app.createdAt).toLocaleDateString('en-US'),
                        })}
                        size="small"
                        variant="outlined"
                      />
                    </MetaChipRow>

                    <CardDivider />

                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      justifyContent="space-between"
                      alignItems={{ xs: 'flex-start', sm: 'center' }}
                      gap={2}
                    >
                      {!isWithdrawDisabled ? (
                        <PillButton
                          variant="outlined"
                          color="error"
                          size="small"
                          disabled={isWithdrawing}
                          onClick={() => setWithdrawTarget(app.id)}
                          startIcon={
                            isWithdrawing ? (
                              <CircularProgress size={12} color="error" />
                            ) : (
                              <RemoveCircleOutlineIcon />
                            )
                          }
                        >
                          {isWithdrawing
                            ? t('applications.withdrawing')
                            : t('applications.withdrawApplication')}
                        </PillButton>
                      ) : (
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          {t('applications.statusUnavailable')}
                        </Typography>
                      )}

                      <PillButton
                        variant="outlined"
                        size="small"
                        disabled={actionLoading === `chat-${app.id}` || app.status === 'WITHDRAWN'}
                        onClick={() => handleOpenChat(app.id)}
                        startIcon={
                          actionLoading === `chat-${app.id}` ? (
                            <CircularProgress size={14} color="inherit" />
                          ) : (
                            <ChatBubbleOutlineIcon />
                          )
                        }
                      >
                        {t('applications.message')}
                      </PillButton>
                    </Stack>
                  </ApplicationCardContent>
                </ApplicationCard>
              );
            })}
          </Stack>
        )}

        <Dialog
          open={!!withdrawTarget}
          onClose={() => setWithdrawTarget(null)}
          maxWidth="xs"
          fullWidth
        >
          <WithdrawDialogTitle>{t('applications.withdrawTitle')}</WithdrawDialogTitle>
          <DialogContent>
            <DialogContentText>{t('applications.withdrawBody')}</DialogContentText>
          </DialogContent>
          <WithdrawDialogActions>
            <Button variant="outlined" onClick={() => setWithdrawTarget(null)}>
              {t('applications.keepApplication')}
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => withdrawTarget && handleWithdraw(withdrawTarget)}
            >
              {t('applications.withdraw')}
            </Button>
          </WithdrawDialogActions>
        </Dialog>
      </PageContainer>
    </>
  );
}

export default function DoctorApplications() {
  return (
    <RoleGuard allowedRole="DOCTOR">
      <DoctorApplicationsContent />
    </RoleGuard>
  );
}

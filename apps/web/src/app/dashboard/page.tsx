'use client';

import AddIcon from '@mui/icons-material/Add';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CloseIcon from '@mui/icons-material/Close';
import DraftsOutlinedIcon from '@mui/icons-material/DraftsOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import PublicIcon from '@mui/icons-material/Public';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import {
  Box,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  Stack,
  Typography,
  FormControl,
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect, useMemo } from 'react';

import { type JobDetail } from '@medboard/shared-types';

import { type JobApplicationRow, fetchJobApplications, updateApplicationStatus } from '../../lib/api/applications';
import { startConversation } from '../../lib/api/chats';
import { fetchMyJobs, publishJob, closeJob } from '../../lib/api/jobs';
import { getErrorMessage } from '../../lib/errors';
import { getJobStatusStyle, getAppStatusStyle } from '../../lib/format';
import { EmptyState, useToast } from '../../ui-kit';
import { AppHeader } from '../../widgets/AppHeader';
import { RoleGuard } from '../../widgets/RoleGuard';

import {
  ApplicantAvatar,
  ApplicantCard,
  ApplicantCardContent,
  ApplicantDivider,
  ApplicantNameLink,
  ApplicantStatusCell,
  ApplicantTopGrid,
  ApplicantsHeader,
  BioBox,
  BoldChip,
  ColumnTitle,
  CountChip,
  CountChipIcon,
  CoverLetterBox,
  DashboardContainer,
  ItalicText,
  JobCardContent,
  JobCardDivider,
  JobCardHeader,
  JobListCard,
  JobStatusChip,
  JobSummaryText,
  JobTitleBox,
  MessageButton,
  MetaRow,
  PageBackground,
  PageHeaderStack,
  PageTitle,
  PillActionButton,
  PlaceholderPaper,
  PostJobButton,
  RoundedAlert,
  RoundedSkeleton,
  SectionCaption,
  SelectedJobTitle,
  StatCardPaper,
  StatIconBox,
  StatTextBox,
  StatValue,
  StatsGrid,
  StatusSelect,
  StatusStack,
  TruncatedTitle,
} from './styled';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  tint: string;
}

function StatCard({ icon, label, value, tint }: StatCardProps) {
  return (
    <StatCardPaper variant="outlined">
      <StatIconBox tint={tint}>
        {icon}
      </StatIconBox>
      <StatTextBox>
        <StatValue variant="h5" fontWeight={850}>
          {value}
        </StatValue>
        <Typography variant="caption" color="text.secondary" fontWeight={650}>
          {label}
        </Typography>
      </StatTextBox>
    </StatCardPaper>
  );
}

function EmployerDashboardContent() {
  const router = useRouter();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<JobDetail[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [applications, setApplications] = useState<JobApplicationRow[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState<string | null>(null);
  const [loadingApps, setLoadingApps] = useState(false);
  const [appsError, setAppsError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const loadJobs = async () => {
    try {
      setLoadingJobs(true);
      setJobsError(null);
      const data = await fetchMyJobs();
      setJobs(data);
      if (data.length > 0 && !selectedJobId) {
        setSelectedJobId(data[0].id);
      }
    } catch (err) {
      console.error('Failed to load my jobs:', err);
      setJobsError(getErrorMessage(err, 'Failed to load your jobs. Please check your connection and try again.'));
    } finally {
      setLoadingJobs(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    if (!selectedJobId) return;

    const loadApps = async () => {
      try {
        setLoadingApps(true);
        setAppsError(null);
        const data = await fetchJobApplications(selectedJobId);
        setApplications(data);
      } catch (err) {
        console.error('Failed to load applications:', err);
        setAppsError(getErrorMessage(err, 'Failed to load applications for this job.'));
      } finally {
        setLoadingApps(false);
      }
    };

    loadApps();
  }, [selectedJobId]);

  const handlePublishJob = async (id: string) => {
    try {
      setActionLoading(`publish-${id}`);
      await publishJob(id);
      await loadJobs();
      toast('Job published — it is now visible to candidates.', 'success');
    } catch (err) {
      console.error(err);
      toast(getErrorMessage(err, 'Failed to publish the job.'), 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCloseJob = async (id: string) => {
    try {
      setActionLoading(`close-${id}`);
      await closeJob(id);
      await loadJobs();
      toast('Job closed — it no longer accepts applications.', 'success');
    } catch (err) {
      console.error(err);
      toast(getErrorMessage(err, 'Failed to close the job.'), 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateStatus = async (appId: string, status: string) => {
    try {
      setActionLoading(`app-${appId}`);
      await updateApplicationStatus(appId, status);
      if (selectedJobId) {
        const data = await fetchJobApplications(selectedJobId);
        setApplications(data);
      }
      toast('Application status updated.', 'success');
    } catch (err) {
      console.error(err);
      toast(getErrorMessage(err, 'Failed to update the application status.'), 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleOpenChat = async (appId: string) => {
    try {
      setActionLoading(`chat-${appId}`);
      const conversationId = await startConversation(appId);
      router.push(`/messages/${conversationId}`);
    } catch (err) {
      console.error('Failed to open conversation:', err);
      toast(getErrorMessage(err, 'Failed to open the conversation.'), 'error');
      setActionLoading(null);
    }
  };

  const selectedJob = jobs.find((j) => j.id === selectedJobId);

  const stats = useMemo(
    () => ({
      total: jobs.length,
      published: jobs.filter((j) => j.status === 'PUBLISHED').length,
      drafts: jobs.filter((j) => j.status === 'DRAFT').length,
    }),
    [jobs],
  );

  return (
    <>
      <AppHeader />
      <PageBackground>
        <DashboardContainer maxWidth="xl">
          <PageHeaderStack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            gap={2}
          >
            <Box>
              <PageTitle variant="h4" fontWeight={850}>
                Employer dashboard
              </PageTitle>
              <Typography variant="body1" color="text.secondary">
                Manage your job postings and review candidate applications.
              </Typography>
            </Box>
            <PostJobButton
              component={Link}
              href="/jobs/new"
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
            >
              Post a job
            </PostJobButton>
          </PageHeaderStack>

          {loadingJobs ? (
            <Stack spacing={2}>
              <RoundedSkeleton variant="rounded" height={88} />
              <RoundedSkeleton variant="rounded" height={180} />
              <RoundedSkeleton variant="rounded" height={180} />
            </Stack>
          ) : jobsError ? (
            <RoundedAlert
              severity="error"
              action={
                <Button color="inherit" size="small" onClick={loadJobs}>
                  Retry
                </Button>
              }
            >
              {jobsError}
            </RoundedAlert>
          ) : jobs.length === 0 ? (
            <EmptyState
              icon={<WorkOutlineIcon />}
              title="You haven't posted any jobs yet"
              description="Create your first job posting and start receiving applications."
              actionLabel="Post a job"
              actionHref="/jobs/new"
            />
          ) : (
            <>

              <StatsGrid container spacing={2.5}>
                <Grid item xs={12} sm={4}>
                  <StatCard
                    icon={<WorkOutlineIcon />}
                    label="Total jobs"
                    value={stats.total}
                    tint="#2B4C7E"
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <StatCard
                    icon={<PublicIcon />}
                    label="Published"
                    value={stats.published}
                    tint="#2E7D5B"
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <StatCard
                    icon={<DraftsOutlinedIcon />}
                    label="Drafts"
                    value={stats.drafts}
                    tint="#B58105"
                  />
                </Grid>
              </StatsGrid>

              <Grid container spacing={4}>

                <Grid item xs={12} md={5}>
                  <ColumnTitle variant="h6" fontWeight={750}>
                    Your jobs ({jobs.length})
                  </ColumnTitle>
                  <Stack spacing={2}>
                    {jobs.map((job) => {
                      const active = job.id === selectedJobId;
                      const stat = getJobStatusStyle(job.status);
                      const isActLoad =
                        actionLoading === `publish-${job.id}` || actionLoading === `close-${job.id}`;

                      return (
                        <JobListCard
                          key={job.id}
                          variant="outlined"
                          onClick={() => setSelectedJobId(job.id)}
                          active={active}
                        >
                          <JobCardContent>
                            <JobCardHeader
                              direction="row"
                              justifyContent="space-between"
                              alignItems="flex-start"
                            >
                              <JobTitleBox>
                                <TruncatedTitle
                                  variant="subtitle1"
                                  fontWeight={800}
                                >
                                  {job.title}
                                </TruncatedTitle>
                                <Typography variant="body2" color="text.secondary" fontWeight={600}>
                                  {job.specialization}
                                </Typography>
                              </JobTitleBox>
                              <JobStatusChip
                                label={stat.label}
                                size="small"
                                chipBg={stat.bg}
                                chipColor={stat.color}
                              />
                            </JobCardHeader>

                            <JobSummaryText
                              variant="body2"
                              color="text.secondary"
                            >
                              {job.summary || 'No summary provided.'}
                            </JobSummaryText>

                            <JobCardDivider />

                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                              <Typography variant="caption" color="text.secondary" fontWeight={650}>
                                Created {new Date(job.createdAt).toLocaleDateString('en-US')}
                              </Typography>

                              <Stack direction="row" spacing={1}>
                                <PillActionButton
                                  size="small"
                                  variant="outlined"
                                  component={Link}
                                  href={`/jobs/${job.id}/edit`}
                                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                                  startIcon={<EditOutlinedIcon />}
                                >
                                  Edit
                                </PillActionButton>
                                {job.status === 'DRAFT' && (
                                  <PillActionButton
                                    size="small"
                                    variant="contained"
                                    color="success"
                                    disabled={isActLoad}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handlePublishJob(job.id);
                                    }}
                                    startIcon={
                                      isActLoad ? (
                                        <CircularProgress size={12} color="inherit" />
                                      ) : (
                                        <CheckCircleOutlineIcon />
                                      )
                                    }
                                  >
                                    Publish
                                  </PillActionButton>
                                )}
                                {job.status === 'PUBLISHED' && (
                                  <PillActionButton
                                    size="small"
                                    variant="outlined"
                                    color="error"
                                    disabled={isActLoad}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleCloseJob(job.id);
                                    }}
                                    startIcon={
                                      isActLoad ? (
                                        <CircularProgress size={12} color="inherit" />
                                      ) : (
                                        <CloseIcon />
                                      )
                                    }
                                  >
                                    Close
                                  </PillActionButton>
                                )}
                              </Stack>
                            </Stack>
                          </JobCardContent>
                        </JobListCard>
                      );
                    })}
                  </Stack>
                </Grid>

                <Grid item xs={12} md={7}>
                  {selectedJob ? (
                    <Box>
                      <ApplicantsHeader
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                      >
                        <SelectedJobTitle variant="h6" fontWeight={750}>
                          Applicants for &ldquo;{selectedJob.title}&rdquo;
                        </SelectedJobTitle>
                        <CountChip
                          icon={<CountChipIcon />}
                          label={applications.length}
                          size="small"
                        />
                      </ApplicantsHeader>

                      {loadingApps ? (
                        <Stack spacing={2}>
                          <RoundedSkeleton variant="rounded" height={200} />
                          <RoundedSkeleton variant="rounded" height={200} />
                        </Stack>
                      ) : appsError ? (
                        <RoundedAlert severity="error">
                          {appsError}
                        </RoundedAlert>
                      ) : applications.length === 0 ? (
                        <EmptyState
                          size="compact"
                          icon={<PeopleAltOutlinedIcon />}
                          title="No applications yet"
                          description={
                            selectedJob.status === 'DRAFT'
                              ? 'Publish this job to start receiving applications.'
                              : 'Applications will appear here as candidates apply.'
                          }
                        />
                      ) : (
                        <Stack spacing={3}>
                          {applications.map((app) => {
                            const doctor = app.doctor || {};
                            const profile = doctor.doctorProfile || {};
                            const isStatusLoad = actionLoading === `app-${app.id}`;
                            const isChatLoad = actionLoading === `chat-${app.id}`;
                            const appStyle = getAppStatusStyle(app.status);

                            return (
                              <ApplicantCard
                                key={app.id}
                                variant="outlined"
                              >
                                <ApplicantCardContent>

                                  <ApplicantTopGrid container spacing={2}>
                                    <Grid item xs={12} sm={8}>
                                      <Stack direction="row" spacing={2} alignItems="center">
                                        <ApplicantAvatar>
                                          {doctor.firstName?.charAt(0) || 'D'}
                                        </ApplicantAvatar>
                                        <Box>
                                          <ApplicantNameLink
                                            variant="subtitle1"
                                            fontWeight={800}
                                            component={Link}
                                            href={`/doctors/${doctor.id || app.doctorId}`}
                                          >
                                            {doctor.firstName} {doctor.lastName}
                                          </ApplicantNameLink>
                                          <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            fontWeight={600}
                                          >
                                            {profile.specialization || 'Doctor'} •{' '}
                                            {profile.yearsOfExp || 0} yrs experience
                                          </Typography>
                                        </Box>
                                      </Stack>
                                    </Grid>
                                    <ApplicantStatusCell
                                      item
                                      xs={12}
                                      sm={4}
                                    >
                                      <BoldChip
                                        label={appStyle.label}
                                        color={appStyle.color}
                                        size="small"
                                      />
                                    </ApplicantStatusCell>
                                  </ApplicantTopGrid>

                                  {profile.bio && (
                                    <BioBox>
                                      <SectionCaption
                                        variant="caption"
                                        color="text.secondary"
                                        fontWeight={700}
                                        display="block"
                                      >
                                        About
                                      </SectionCaption>
                                      <Typography variant="body2" color="text.primary">
                                        {profile.bio}
                                      </Typography>
                                    </BioBox>
                                  )}

                                  {app.coverLetter && (
                                    <CoverLetterBox>
                                      <SectionCaption
                                        variant="caption"
                                        color="text.secondary"
                                        fontWeight={700}
                                        display="block"
                                      >
                                        Cover letter
                                      </SectionCaption>
                                      <ItalicText
                                        variant="body2"
                                        color="text.primary"
                                      >
                                        &ldquo;{app.coverLetter}&rdquo;
                                      </ItalicText>
                                    </CoverLetterBox>
                                  )}

                                  <MetaRow>
                                    {profile.city && (
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        fontWeight={600}
                                      >
                                        Location: {profile.city}
                                        {profile.country ? `, ${profile.country}` : ''}
                                      </Typography>
                                    )}
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                      fontWeight={600}
                                    >
                                      Applied {new Date(app.createdAt).toLocaleDateString('en-US')}
                                    </Typography>
                                  </MetaRow>

                                  <ApplicantDivider />

                                  <Stack
                                    direction={{ xs: 'column', sm: 'row' }}
                                    justifyContent="space-between"
                                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                                    gap={2}
                                  >

                                    <StatusStack
                                      direction="row"
                                      alignItems="center"
                                      spacing={1.5}
                                    >
                                      <Typography
                                        variant="caption"
                                        fontWeight={700}
                                        color="text.secondary"
                                      >
                                        Status:
                                      </Typography>
                                      <FormControl
                                        size="small"
                                        fullWidth
                                        disabled={isStatusLoad || app.status === 'WITHDRAWN'}
                                      >
                                        <StatusSelect
                                          value={app.status}
                                          onChange={(e) => handleUpdateStatus(app.id, e.target.value)}
                                        >

                                          <MenuItem value="SUBMITTED" disabled>
                                            Submitted
                                          </MenuItem>
                                          <MenuItem value="REVIEWING">Reviewing</MenuItem>
                                          <MenuItem value="INTERVIEW">Interview</MenuItem>
                                          <MenuItem value="OFFER">Offer</MenuItem>
                                          <MenuItem value="REJECTED">Rejected</MenuItem>
                                          {app.status === 'WITHDRAWN' && (
                                            <MenuItem value="WITHDRAWN" disabled>
                                              Withdrawn by doctor
                                            </MenuItem>
                                          )}
                                        </StatusSelect>
                                      </FormControl>
                                    </StatusStack>

                                    <MessageButton
                                      variant="outlined"
                                      size="small"
                                      disabled={isChatLoad || app.status === 'WITHDRAWN'}
                                      onClick={() => handleOpenChat(app.id)}
                                      startIcon={
                                        isChatLoad ? (
                                          <CircularProgress size={14} color="inherit" />
                                        ) : (
                                          <ChatBubbleOutlineIcon />
                                        )
                                      }
                                    >
                                      Message
                                    </MessageButton>
                                  </Stack>
                                </ApplicantCardContent>
                              </ApplicantCard>
                            );
                          })}
                        </Stack>
                      )}
                    </Box>
                  ) : (
                    <PlaceholderPaper variant="outlined">
                      <Typography variant="body1" color="text.secondary">
                        Select a job on the left to see its applicants.
                      </Typography>
                    </PlaceholderPaper>
                  )}
                </Grid>
              </Grid>
            </>
          )}
        </DashboardContainer>
      </PageBackground>
    </>
  );
}

export default function EmployerDashboard() {
  return (
    <RoleGuard allowedRole="EMPLOYER">
      <EmployerDashboardContent />
    </RoleGuard>
  );
}

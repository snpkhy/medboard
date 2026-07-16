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
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  Typography,
  Paper,
  Avatar,
  FormControl,
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect, useMemo } from 'react';

import { type JobDetail } from '@medboard/shared-types';

import { RoleGuard } from '../../components/auth/RoleGuard';
import { useToast } from '../../components/feedback/SnackbarProvider';
import { AppHeader } from '../../components/layout/AppHeader';
import { EmptyState } from '../../components/ui/EmptyState';
import { type JobApplicationRow, fetchJobApplications, updateApplicationStatus } from '../../lib/api/applications';
import { startConversation } from '../../lib/api/chats';
import { fetchMyJobs, publishJob, closeJob } from '../../lib/api/jobs';
import { getErrorMessage } from '../../lib/errors';
import { getJobStatusStyle, getAppStatusStyle } from '../../lib/format';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  tint: string;
}

function StatCard({ icon, label, value, tint }: StatCardProps) {
  return (
    <Paper
      variant="outlined"
      sx={{ p: 2.5, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2, height: '100%' }}
    >
      <Box
        sx={{
          width: 46,
          height: 46,
          borderRadius: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: tint,
          color: '#fff',
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h5" fontWeight={850} sx={{ lineHeight: 1.1 }}>
          {value}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={650}>
          {label}
        </Typography>
      </Box>
    </Paper>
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
      <Box sx={{ bgcolor: 'background.default', minHeight: 'calc(100vh - 70px)' }}>
        <Container maxWidth="xl" sx={{ py: 5 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            sx={{ mb: 4 }}
            gap={2}
          >
            <Box>
              <Typography variant="h4" fontWeight={850} sx={{ letterSpacing: '-0.03em' }}>
                Employer dashboard
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Manage your job postings and review candidate applications.
              </Typography>
            </Box>
            <Button
              component={Link}
              href="/jobs/new"
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              sx={{ px: 3.5, py: 1.25, fontWeight: 700, borderRadius: 999 }}
            >
              Post a job
            </Button>
          </Stack>

          {loadingJobs ? (
            <Stack spacing={2}>
              <Skeleton variant="rounded" height={88} sx={{ borderRadius: 3 }} />
              <Skeleton variant="rounded" height={180} sx={{ borderRadius: 3 }} />
              <Skeleton variant="rounded" height={180} sx={{ borderRadius: 3 }} />
            </Stack>
          ) : jobsError ? (
            <Alert
              severity="error"
              sx={{ borderRadius: 3 }}
              action={
                <Button color="inherit" size="small" onClick={loadJobs}>
                  Retry
                </Button>
              }
            >
              {jobsError}
            </Alert>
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

              <Grid container spacing={2.5} sx={{ mb: 4 }}>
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
              </Grid>

              <Grid container spacing={4}>

                <Grid item xs={12} md={5}>
                  <Typography variant="h6" fontWeight={750} sx={{ mb: 2 }}>
                    Your jobs ({jobs.length})
                  </Typography>
                  <Stack spacing={2}>
                    {jobs.map((job) => {
                      const active = job.id === selectedJobId;
                      const stat = getJobStatusStyle(job.status);
                      const isActLoad =
                        actionLoading === `publish-${job.id}` || actionLoading === `close-${job.id}`;

                      return (
                        <Card
                          key={job.id}
                          variant="outlined"
                          onClick={() => setSelectedJobId(job.id)}
                          sx={{
                            cursor: 'pointer',
                            borderRadius: 3,
                            borderColor: active ? 'primary.main' : 'divider',
                            borderWidth: active ? 1.5 : 1,
                            boxShadow: active ? '0 4px 18px rgba(43,76,126,0.08)' : 'none',
                            bgcolor: 'background.paper',
                            transition: 'all 0.15s ease-in-out',
                            '&:hover': {
                              borderColor: active ? 'primary.main' : 'grey.400',
                              boxShadow: '0 4px 14px rgba(43,76,126,0.06)',
                            },
                          }}
                        >
                          <CardContent sx={{ p: 2.5 }}>
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="flex-start"
                              sx={{ mb: 1.5 }}
                            >
                              <Box sx={{ minWidth: 0, flex: 1, pr: 1 }}>
                                <Typography
                                  variant="subtitle1"
                                  fontWeight={800}
                                  sx={{
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {job.title}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" fontWeight={600}>
                                  {job.specialization}
                                </Typography>
                              </Box>
                              <Chip
                                label={stat.label}
                                size="small"
                                sx={{
                                  bgcolor: stat.bg,
                                  color: stat.color,
                                  fontWeight: 750,
                                  fontSize: '0.75rem',
                                  height: 24,
                                }}
                              />
                            </Stack>

                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                mb: 2,
                                display: { xs: 'none', sm: '-webkit-box' },
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {job.summary || 'No summary provided.'}
                            </Typography>

                            <Divider sx={{ my: 1.5 }} />

                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                              <Typography variant="caption" color="text.secondary" fontWeight={650}>
                                Created {new Date(job.createdAt).toLocaleDateString('en-US')}
                              </Typography>

                              <Stack direction="row" spacing={1}>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  component={Link}
                                  href={`/jobs/${job.id}/edit`}
                                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                                  startIcon={<EditOutlinedIcon />}
                                  sx={{ py: 0.5, px: 2, borderRadius: 999, fontSize: '0.75rem' }}
                                >
                                  Edit
                                </Button>
                                {job.status === 'DRAFT' && (
                                  <Button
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
                                    sx={{ py: 0.5, px: 2, borderRadius: 999, fontSize: '0.75rem' }}
                                  >
                                    Publish
                                  </Button>
                                )}
                                {job.status === 'PUBLISHED' && (
                                  <Button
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
                                    sx={{ py: 0.5, px: 2, borderRadius: 999, fontSize: '0.75rem' }}
                                  >
                                    Close
                                  </Button>
                                )}
                              </Stack>
                            </Stack>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </Stack>
                </Grid>

                <Grid item xs={12} md={7}>
                  {selectedJob ? (
                    <Box>
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        sx={{ mb: 2 }}
                      >
                        <Typography variant="h6" fontWeight={750} sx={{ minWidth: 0 }}>
                          Applicants for &ldquo;{selectedJob.title}&rdquo;
                        </Typography>
                        <Chip
                          icon={<PeopleAltOutlinedIcon sx={{ fontSize: 16 }} />}
                          label={applications.length}
                          size="small"
                          sx={{ fontWeight: 750, bgcolor: '#EDF2F9', color: 'primary.dark' }}
                        />
                      </Stack>

                      {loadingApps ? (
                        <Stack spacing={2}>
                          <Skeleton variant="rounded" height={200} sx={{ borderRadius: 3 }} />
                          <Skeleton variant="rounded" height={200} sx={{ borderRadius: 3 }} />
                        </Stack>
                      ) : appsError ? (
                        <Alert severity="error" sx={{ borderRadius: 3 }}>
                          {appsError}
                        </Alert>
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
                              <Card
                                key={app.id}
                                variant="outlined"
                                sx={{ borderRadius: 3, overflow: 'visible' }}
                              >
                                <CardContent sx={{ p: 3 }}>

                                  <Grid container spacing={2} sx={{ mb: 2 }}>
                                    <Grid item xs={12} sm={8}>
                                      <Stack direction="row" spacing={2} alignItems="center">
                                        <Avatar
                                          sx={{
                                            bgcolor: 'primary.light',
                                            color: 'primary.contrastText',
                                            width: 48,
                                            height: 48,
                                            fontWeight: 700,
                                          }}
                                        >
                                          {doctor.firstName?.charAt(0) || 'D'}
                                        </Avatar>
                                        <Box>
                                          <Typography
                                            variant="subtitle1"
                                            fontWeight={800}
                                            component={Link}
                                            href={`/doctors/${doctor.id || app.doctorId}`}
                                            sx={{
                                              display: 'block',
                                              color: 'text.primary',
                                              textDecoration: 'none',
                                              '&:hover': {
                                                color: 'primary.main',
                                                textDecoration: 'underline',
                                              },
                                            }}
                                          >
                                            {doctor.firstName} {doctor.lastName}
                                          </Typography>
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
                                    <Grid
                                      item
                                      xs={12}
                                      sm={4}
                                      sx={{
                                        display: 'flex',
                                        justifyContent: { xs: 'flex-start', sm: 'flex-end' },
                                        alignItems: 'center',
                                      }}
                                    >
                                      <Chip
                                        label={appStyle.label}
                                        color={appStyle.color}
                                        size="small"
                                        sx={{ fontWeight: 750 }}
                                      />
                                    </Grid>
                                  </Grid>

                                  {profile.bio && (
                                    <Box
                                      sx={{
                                        mt: 1.5,
                                        p: 2,
                                        bgcolor: 'background.default',
                                        borderRadius: 2.5,
                                      }}
                                    >
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        fontWeight={700}
                                        display="block"
                                        sx={{ mb: 0.5, textTransform: 'uppercase' }}
                                      >
                                        About
                                      </Typography>
                                      <Typography variant="body2" color="text.primary">
                                        {profile.bio}
                                      </Typography>
                                    </Box>
                                  )}

                                  {app.coverLetter && (
                                    <Box
                                      sx={{
                                        mt: 1.5,
                                        p: 2,
                                        bgcolor: '#EDF2F9',
                                        borderRadius: 2.5,
                                        borderLeft: '3px solid',
                                        borderColor: 'primary.main',
                                      }}
                                    >
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        fontWeight={700}
                                        display="block"
                                        sx={{ mb: 0.5, textTransform: 'uppercase' }}
                                      >
                                        Cover letter
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        color="text.primary"
                                        sx={{ fontStyle: 'italic' }}
                                      >
                                        &ldquo;{app.coverLetter}&rdquo;
                                      </Typography>
                                    </Box>
                                  )}

                                  <Box sx={{ mt: 1.5, display: 'flex', gap: 2.5, flexWrap: 'wrap' }}>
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
                                  </Box>

                                  <Divider sx={{ my: 2.5 }} />

                                  <Stack
                                    direction={{ xs: 'column', sm: 'row' }}
                                    justifyContent="space-between"
                                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                                    gap={2}
                                  >

                                    <Stack
                                      direction="row"
                                      alignItems="center"
                                      spacing={1.5}
                                      sx={{ minWidth: 240 }}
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
                                        <Select
                                          value={app.status}
                                          onChange={(e) => handleUpdateStatus(app.id, e.target.value)}
                                          sx={{ borderRadius: 2, fontSize: '0.85rem' }}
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
                                        </Select>
                                      </FormControl>
                                    </Stack>

                                    <Button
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
                                      sx={{ borderRadius: 999, whiteSpace: 'nowrap' }}
                                    >
                                      Message
                                    </Button>
                                  </Stack>
                                </CardContent>
                              </Card>
                            );
                          })}
                        </Stack>
                      )}
                    </Box>
                  ) : (
                    <Paper variant="outlined" sx={{ p: 6, textAlign: 'center', borderRadius: 4 }}>
                      <Typography variant="body1" color="text.secondary">
                        Select a job on the left to see its applicants.
                      </Typography>
                    </Paper>
                  )}
                </Grid>
              </Grid>
            </>
          )}
        </Container>
      </Box>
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

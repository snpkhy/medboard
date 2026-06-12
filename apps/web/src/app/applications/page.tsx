'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import LaunchIcon from '@mui/icons-material/Launch';

import { AppHeader } from '../../components/layout/AppHeader';
import { fetchMyApplications, withdrawApplication } from '../../lib/api/applications';
import { startConversation } from '../../lib/api/chats';
import { getAppStatusStyle } from '../../lib/format';
import { getErrorMessage } from '../../lib/errors';
import { RoleGuard } from '../../components/auth/RoleGuard';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/feedback/SnackbarProvider';

function DoctorApplicationsContent() {
  const router = useRouter();
  const { toast } = useToast();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<string | null>(null);

  // Load doctor's applications
  const loadApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchMyApplications();
      setApplications(data);
    } catch (err) {
      console.error('Failed to load applications:', err);
      setError(getErrorMessage(err, 'Failed to load your applications. Please check your connection and try again.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  // Open (or create) the chat thread for this application
  const handleOpenChat = async (id: string) => {
    try {
      setActionLoading(`chat-${id}`);
      const conversationId = await startConversation(id);
      router.push(`/messages/${conversationId}`);
    } catch (err) {
      console.error('Failed to open conversation:', err);
      toast(getErrorMessage(err, 'Failed to open the conversation.'), 'error');
      setActionLoading(null);
    }
  };

  // Withdraw application action — confirmed via dialog
  const handleWithdraw = async (id: string) => {
    setWithdrawTarget(null);
    try {
      setActionLoading(id);
      await withdrawApplication(id);
      await loadApplications();
      toast('Application withdrawn.', 'success');
    } catch (err) {
      console.error('Failed to withdraw application:', err);
      toast(getErrorMessage(err, 'Failed to withdraw the application.'), 'error');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <>
      <AppHeader />
      <Container maxWidth="md" sx={{ py: 5 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight={850} sx={{ letterSpacing: '-0.03em', mb: 1 }}>
            My applications
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Here you can track the status of every application you've submitted.
          </Typography>
        </Box>

        {loading ? (
          <Stack spacing={3}>
            <Skeleton variant="rounded" height={190} sx={{ borderRadius: 3.5 }} />
            <Skeleton variant="rounded" height={190} sx={{ borderRadius: 3.5 }} />
          </Stack>
        ) : error ? (
          <Alert
            severity="error"
            sx={{ borderRadius: 3 }}
            action={
              <Button color="inherit" size="small" onClick={loadApplications}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        ) : applications.length === 0 ? (
          <EmptyState
            icon={<WorkOutlineIcon />}
            title="You haven't applied to any jobs yet"
            description="Find the right opportunities for you in our job listings!"
            actionLabel="Browse jobs"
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
                <Card key={app.id} variant="outlined" sx={{ borderRadius: 3.5 }}>
                  <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} sx={{ mb: 2 }} gap={2}>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                          component={Link}
                          href={`/jobs/${job.id}`}
                          variant="h6"
                          fontWeight={800}
                          color="primary.dark"
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 1,
                            textDecoration: 'none',
                            lineHeight: 1.2,
                            mb: 0.5,
                            '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                          }}
                        >
                          {job.title}
                          <LaunchIcon sx={{ fontSize: 16 }} />
                        </Typography>
                        <Typography variant="body2" color="text.secondary" fontWeight={650}>
                          {job.employerName || 'Medical employer'}
                        </Typography>
                      </Box>
                      <Chip
                        label={stat.label}
                        color={stat.color as any}
                        sx={{ fontWeight: 750 }}
                      />
                    </Stack>

                    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mb: 2.5 }}>
                      {(job.city || job.country) && (
                        <Chip
                          icon={<LocationOnOutlinedIcon sx={{ fontSize: '16px !important' }} />}
                          label={[job.city, job.country].filter(Boolean).join(', ')}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 650, color: 'text.secondary' }}
                        />
                      )}
                      <Chip
                        label={`Applied: ${new Date(app.createdAt).toLocaleDateString('en-US')}`}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 650, color: 'text.secondary' }}
                      />
                    </Stack>

                    <Divider sx={{ my: 2 }} />

                    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} gap={2}>
                      {/* Withdraw action */}
                      {!isWithdrawDisabled ? (
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          disabled={isWithdrawing}
                          onClick={() => setWithdrawTarget(app.id)}
                          startIcon={isWithdrawing ? <CircularProgress size={12} color="error" /> : <RemoveCircleOutlineIcon />}
                          sx={{ borderRadius: 999 }}
                        >
                          {isWithdrawing ? 'Withdrawing...' : 'Withdraw application'}
                        </Button>
                      ) : (
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          This action is unavailable for the current status
                        </Typography>
                      )}

                      {/* Message the employer */}
                      <Button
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
                        sx={{ borderRadius: 999 }}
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

        {/* Withdraw confirmation */}
        <Dialog open={!!withdrawTarget} onClose={() => setWithdrawTarget(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ fontWeight: 800 }}>Withdraw application?</DialogTitle>
          <DialogContent>
            <DialogContentText>
              The employer will no longer see your application. You can re-apply to this job later
              if you change your mind.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
            <Button variant="outlined" onClick={() => setWithdrawTarget(null)}>
              Keep application
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => withdrawTarget && handleWithdraw(withdrawTarget)}
            >
              Withdraw
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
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

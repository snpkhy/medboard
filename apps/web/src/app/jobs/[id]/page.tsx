import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import BoltIcon from '@mui/icons-material/Bolt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ApplySection } from '../../../components/jobs/ApplySection';
import { SaveJobButton } from '../../../components/jobs/SaveJobButton';
import { AppHeader } from '../../../components/layout/AppHeader';
import { fetchJob } from '../../../lib/api/jobs';
import { employmentLabel, formatSalary, shiftLabel } from '../../../lib/format';

function Fact({ icon, label, value, accent = false }: { icon: React.ReactNode; label: string; value: string; accent?: boolean }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Avatar sx={{ width: 44, height: 44, bgcolor: 'background.paper', color: 'text.secondary', border: '1px solid', borderColor: 'divider', boxShadow: '0 1px 2px rgba(30,50,80,0.04)' }}>
        {icon}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" color="text.secondary" fontWeight={600} sx={{ lineHeight: 1.2, mb: 0.25 }}>
          {label}
        </Typography>
        <Typography variant="body1" fontWeight={800} color={accent ? 'primary.main' : 'text.primary'} sx={{ letterSpacing: '-0.01em' }}>
          {value}
        </Typography>
      </Box>
    </Box>
  );
}

export default async function JobDetailPage({ params }: { params: { id: string } }) {
  const job = await fetchJob(params.id);
  if (!job) notFound();

  const salary = formatSalary(job);
  const shift = shiftLabel(job.shift);
  const avatarLetter = (job.employerName || job.title).charAt(0).toUpperCase();

  return (
    <>
      <AppHeader />
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Button
        component={Link}
        href="/jobs"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 4, fontWeight: 700, color: 'text.secondary', '&:hover': { bgcolor: 'background.paper', color: 'text.primary' } }}
      >
        Back to jobs
      </Button>

      <Grid container spacing={5}>
        <Grid item xs={12} md={8}>

          <Box sx={{ mb: 5 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ xs: 'flex-start', sm: 'center' }}>
              <Avatar
                variant="rounded"
                sx={{
                  width: { xs: 72, md: 84 },
                  height: { xs: 72, md: 84 },
                  bgcolor: '#EDF2F9',
                  color: 'primary.main',
                  fontWeight: 800,
                  fontSize: '2.5rem',
                  borderRadius: 4
                }}
              >
                {avatarLetter}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" sx={{ mb: 1.5 }}>
                  <Typography variant="h3" component="h1" fontWeight={800} sx={{ letterSpacing: '-0.025em', lineHeight: 1.1 }}>
                    {job.title}
                  </Typography>
                  {job.urgent && (
                    <Chip
                      icon={<BoltIcon sx={{ color: '#8E2814 !important' }} />}
                      label="Urgent"
                      size="small"
                      sx={{ bgcolor: '#FBE9E7', color: '#C45C3A', fontWeight: 750, '& .MuiChip-icon': { color: '#C45C3A' } }}
                    />
                  )}
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  <Typography variant="subtitle1" fontWeight={750} color="text.primary">
                    {job.employerName || 'Medical employer'}
                  </Typography>
                  <VerifiedUserIcon color="primary" sx={{ fontSize: 18 }} />
                  {job.city && (
                    <>
                      <Typography color="text.secondary" sx={{ mx: 0.5 }}>·</Typography>
                      <Typography color="text.secondary" fontWeight={600}>{job.city}</Typography>
                    </>
                  )}
                </Stack>
              </Box>
            </Stack>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: { xs: 3, sm: 4 }, mb: 6 }}>
            <Fact icon={<AttachMoneyOutlinedIcon />} label="Salary" value={salary ? `${salary} / ${job.salaryPeriod === 'YEAR' ? 'year' : job.salaryPeriod === 'WEEK' ? 'week' : 'hr'}` : 'Negotiable'} accent />
            <Fact icon={<WorkOutlineOutlinedIcon />} label="Employment" value={employmentLabel(job.employmentType)} />
            {shift && <Fact icon={<AccessTimeOutlinedIcon />} label="Schedule" value={shift} />}
            {job.city && <Fact icon={<LocationOnOutlinedIcon />} label="Location" value={job.city} />}
            {job.experience && <Fact icon={<WorkspacePremiumOutlinedIcon />} label="Experience" value={job.experience} />}
            <Fact icon={<AutoAwesomeOutlinedIcon />} label="Specialization" value={job.specialization} />
          </Box>

          <Stack spacing={5}>
            {(job.summary || job.description) && (
              <Box>
                <Typography variant="h5" fontWeight={800} gutterBottom sx={{ letterSpacing: '-0.01em', mb: 2 }}>About the role</Typography>
                {job.summary && (
                  <Typography variant="body1" sx={{ color: 'text.primary', lineHeight: 1.6, fontSize: '1.05rem' }}>{job.summary}</Typography>
                )}
                {job.description && (
                  <Typography variant="body1" sx={{ color: 'text.primary', lineHeight: 1.6, mt: job.summary ? 2 : 0, whiteSpace: 'pre-line', fontSize: '1.05rem' }}>{job.description}</Typography>
                )}
              </Box>
            )}

            {job.requirements && job.requirements.length > 0 && (
              <Box>
                <Typography variant="h5" fontWeight={800} gutterBottom sx={{ letterSpacing: '-0.01em', mb: 2 }}>Requirements</Typography>
                <List disablePadding>
                  {job.requirements.map((r, i) => (
                    <ListItem key={i} sx={{ px: 0, py: 0.75, alignItems: 'flex-start' }}>
                      <ListItemIcon sx={{ minWidth: 36, mt: 0.5 }}><CheckCircleIcon sx={{ color: '#2E8B57', fontSize: 22 }} /></ListItemIcon>
                      <ListItemText primary={r} primaryTypographyProps={{ color: 'text.primary', fontWeight: 500, fontSize: '1.05rem', lineHeight: 1.5 }} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {job.benefits && job.benefits.length > 0 && (
              <Box>
                <Typography variant="h5" fontWeight={800} gutterBottom sx={{ letterSpacing: '-0.01em', mb: 2.5 }}>What we offer</Typography>
                <Stack direction="row" flexWrap="wrap" gap={1.5}>
                  {job.benefits.map((b, i) => (
                    <Chip
                      key={i}
                      icon={<AutoAwesomeOutlinedIcon sx={{ fontSize: '18px !important', color: 'primary.main' }} />}
                      label={b}
                      sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', fontWeight: 650, color: 'text.primary', p: 1.5, borderRadius: 3, fontSize: '0.95rem' }}
                    />
                  ))}
                </Stack>
              </Box>
            )}
          </Stack>
        </Grid>

        <Grid item xs={12} md={4}>
          <Box sx={{ position: 'sticky', top: 100 }}>
            <Card variant="outlined" sx={{ borderRadius: 5, boxShadow: '0 4px 12px rgba(30,50,80,0.04)' }}>
              <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                <Typography color="text.secondary" fontWeight={650} fontSize="0.95rem" gutterBottom>Compensation</Typography>
                <Typography variant="h3" fontWeight={800} color="primary.main" sx={{ letterSpacing: '-0.03em', mb: 0.5 }}>
                  {salary || 'Negotiable'}
                </Typography>
                {salary && (
                    <Typography color="text.secondary" variant="body2" fontWeight={600} sx={{ mb: 3 }}>
                      {job.salaryPeriod === 'YEAR' ? 'per year' : job.salaryPeriod === 'WEEK' ? 'per week' : 'per hour'}
                    </Typography>
                )}

                <Stack spacing={2} sx={{ mt: 3 }}>
                  <ApplySection jobId={job.id} />
                </Stack>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="body2" color="text.secondary" fontWeight={600}>
                    {job.publishedAt
                      ? `Posted ${new Date(job.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                      : 'Posted recently'}
                  </Typography>
                  <SaveJobButton jobId={job.id} size="medium" />
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Grid>
      </Grid>
    </Container>
    </>
  );
}

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Link as MuiLink,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { AppHeader } from '../../../components/layout/AppHeader';
import { fetchDoctorPublicProfile } from '../../../lib/api/users';
import { createServerGqlClient } from '../../../lib/graphql/server';

function formatDate(value?: string | null): string | null {
  if (!value) return null;
  return new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default async function DoctorPublicProfilePage({ params }: { params: { id: string } }) {
  let doctor;
  try {
    doctor = await fetchDoctorPublicProfile(params.id, await createServerGqlClient());
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (message.includes('401') || message.includes('Unauthorized') || message.includes('JWT')) {
      redirect(`/login?next=/doctors/${params.id}`);
    }
    notFound();
  }

  const profile = doctor.profile;
  const fullName = `${doctor.firstName} ${doctor.lastName}`;
  const initials = `${doctor.firstName.charAt(0)}${doctor.lastName.charAt(0)}`.toUpperCase();
  const location = [profile?.city, profile?.country].filter(Boolean).join(', ');
  const certificates = profile?.certificates ?? [];

  return (
    <>
      <AppHeader />
      <Container maxWidth="md" sx={{ py: 5 }}>
        <Button
          component={Link}
          href="/dashboard"
          startIcon={<ArrowBackIcon />}
          sx={{ mb: 3, fontWeight: 700, color: 'text.secondary' }}
        >
          Back to dashboard
        </Button>

        <Paper variant="outlined" sx={{ p: { xs: 3, md: 4 }, borderRadius: 4, mb: 3 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ sm: 'center' }}>
            <Avatar
              sx={{
                width: 72,
                height: 72,
                bgcolor: 'primary.light',
                color: 'primary.contrastText',
                fontWeight: 800,
                fontSize: '1.5rem',
              }}
            >
              {initials}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
                {fullName}
              </Typography>
              <Stack direction="row" spacing={2} flexWrap="wrap" sx={{ mt: 1 }}>
                {profile?.specialization && (
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <WorkOutlineOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                    <Typography color="text.secondary" fontWeight={650}>
                      {profile.specialization}
                      {profile.yearsOfExp != null && ` · ${profile.yearsOfExp} yrs experience`}
                    </Typography>
                  </Stack>
                )}
                {location && (
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <LocationOnOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                    <Typography color="text.secondary" fontWeight={650}>
                      {location}
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </Box>
          </Stack>

          {profile?.bio && (
            <Typography sx={{ mt: 3, lineHeight: 1.6, whiteSpace: 'pre-line' }}>
              {profile.bio}
            </Typography>
          )}
        </Paper>

        <Paper variant="outlined" sx={{ p: { xs: 3, md: 4 }, borderRadius: 4 }}>
          <Typography variant="h6" fontWeight={750} sx={{ mb: 2 }}>
            Certificates & licenses
          </Typography>

          {certificates.length === 0 ? (
            <Typography color="text.secondary" fontWeight={600}>
              This doctor hasn&apos;t added any certificates yet.
            </Typography>
          ) : (
            <List disablePadding>
              {certificates.map((cert) => {
                const issued = formatDate(cert.issuedAt);
                const expires = formatDate(cert.expiresAt);
                const meta = [
                  cert.issuer,
                  issued ? `Issued ${issued}` : null,
                  expires ? `Expires ${expires}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <ListItem
                    key={cert.id}
                    sx={{
                      px: 0,
                      py: 1.25,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      '&:last-child': { borderBottom: 'none' },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <DescriptionOutlinedIcon color="action" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Stack direction="row" spacing={1} alignItems="center">
                          <MuiLink
                            href={cert.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            fontWeight={700}
                            underline="hover"
                            color="text.primary"
                          >
                            {cert.title}
                          </MuiLink>
                          {cert.verified && (
                            <Chip
                              icon={<VerifiedRoundedIcon />}
                              label="Verified"
                              size="small"
                              color="primary"
                              sx={{ fontWeight: 700 }}
                            />
                          )}
                        </Stack>
                      }
                      secondary={meta || cert.fileName}
                    />
                  </ListItem>
                );
              })}
            </List>
          )}
        </Paper>
      </Container>
    </>
  );
}

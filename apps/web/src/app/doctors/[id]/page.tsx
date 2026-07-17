import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import { List, ListItemText, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { fetchDoctorPublicProfile } from '../../../lib/api/users';
import { createServerGqlClient } from '../../../lib/graphql/server';
import { AppHeader } from '../../../widgets/AppHeader';

import {
  BackButton,
  BioText,
  CertificateIcon,
  CertificateItem,
  CertificateLink,
  DoctorAvatar,
  DoctorName,
  IdentityBody,
  IdentityCard,
  MetaIconWrap,
  MetaRow,
  PageContainer,
  SectionCard,
  SectionTitle,
  VerifiedChip,
} from './styled';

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
      <PageContainer maxWidth="md">
        <BackButton component={Link} href="/dashboard" startIcon={<ArrowBackIcon />}>
          Back to dashboard
        </BackButton>

        <IdentityCard variant="outlined">
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ sm: 'center' }}>
            <DoctorAvatar>{initials}</DoctorAvatar>
            <IdentityBody>
              <DoctorName variant="h4" fontWeight={800}>
                {fullName}
              </DoctorName>
              <MetaRow direction="row" spacing={2} flexWrap="wrap">
                {profile?.specialization && (
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <MetaIconWrap>
                      <WorkOutlineOutlinedIcon />
                    </MetaIconWrap>
                    <Typography color="text.secondary" fontWeight={650}>
                      {profile.specialization}
                      {profile.yearsOfExp != null && ` · ${profile.yearsOfExp} yrs experience`}
                    </Typography>
                  </Stack>
                )}
                {location && (
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <MetaIconWrap>
                      <LocationOnOutlinedIcon />
                    </MetaIconWrap>
                    <Typography color="text.secondary" fontWeight={650}>
                      {location}
                    </Typography>
                  </Stack>
                )}
              </MetaRow>
            </IdentityBody>
          </Stack>

          {profile?.bio && <BioText>{profile.bio}</BioText>}
        </IdentityCard>

        <SectionCard variant="outlined">
          <SectionTitle variant="h6" fontWeight={750}>
            Certificates & licenses
          </SectionTitle>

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
                  <CertificateItem key={cert.id}>
                    <CertificateIcon>
                      <DescriptionOutlinedIcon color="action" />
                    </CertificateIcon>
                    <ListItemText
                      primary={
                        <Stack direction="row" spacing={1} alignItems="center">
                          <CertificateLink
                            href={cert.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            underline="hover"
                          >
                            {cert.title}
                          </CertificateLink>
                          {cert.verified && (
                            <VerifiedChip
                              icon={<VerifiedRoundedIcon />}
                              label="Verified"
                              size="small"
                              color="primary"
                            />
                          )}
                        </Stack>
                      }
                      secondary={meta || cert.fileName}
                    />
                  </CertificateItem>
                );
              })}
            </List>
          )}
        </SectionCard>
      </PageContainer>
    </>
  );
}

'use client';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import { List, ListItemText, Stack, Typography } from '@mui/material';
import Link from 'next/link';

import { useI18n } from '../../../i18n/I18nProvider';
import { type DoctorPublicProfile } from '../../../lib/api/users';
import { getSpecializationLabel } from '../../../lib/specializations';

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

export function DoctorProfileView({ doctor }: { doctor: DoctorPublicProfile }) {
  const { t } = useI18n();

  const profile = doctor.profile;
  const fullName = `${doctor.firstName} ${doctor.lastName}`;
  const initials = `${doctor.firstName.charAt(0)}${doctor.lastName.charAt(0)}`.toUpperCase();
  const location = [profile?.city, profile?.country].filter(Boolean).join(', ');
  const certificates = profile?.certificates ?? [];

  return (
    <PageContainer maxWidth="lg">
      <BackButton
        component={Link}
        href="/doctors"
        startIcon={<ArrowBackIcon />}
        sx={{ textTransform: 'none', mb: 3 }}
      >
        {t('doctors.backToDashboard')}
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
                    {getSpecializationLabel(profile.specialization, t)}
                    {profile.yearsOfExp != null &&
                      ` · ${t('dashboard.yrsExperience', { count: profile.yearsOfExp })}`}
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
          {t('certificates.title')}
        </SectionTitle>

        {certificates.length === 0 ? (
          <Typography color="text.secondary" fontWeight={600}>
            {t('certificates.doctorEmpty')}
          </Typography>
        ) : (
          <List disablePadding>
            {certificates.map((cert) => {
              const issued = formatDate(cert.issuedAt);
              const expires = formatDate(cert.expiresAt);
              const meta = [
                cert.issuer,
                issued ? t('certificates.issuedOn', { date: issued }) : null,
                expires ? t('certificates.expiresOn', { date: expires }) : null,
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
                            label={t('certificates.verified')}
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
  );
}

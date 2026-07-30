'use client';

import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import { Box, Grid, List, ListItemText, Stack, Typography } from '@mui/material';
import Link from 'next/link';

import { type JobDetail } from '@medboard/shared-types';

import { employmentTypeKey, shiftKey } from '../../../application/jobs/job-filter-options';
import { useI18n } from '../../../i18n/I18nProvider';
import { formatSalary } from '../../../lib/format';
import { ApplySection } from '../../../widgets/ApplySection';
import { SaveJobButton } from '../../../widgets/SaveJobButton';

import {
  ApplyStack,
  BackButton,
  BenefitChip,
  BenefitIcon,
  BenefitsSectionTitle,
  CardFooter,
  CheckIcon,
  CompanyAvatar,
  DescriptionText,
  DetailContainer,
  DotSeparator,
  FactAvatar,
  FactBody,
  FactLabel,
  FactRow,
  FactValue,
  FactsGrid,
  FlexGrowBox,
  HeaderBlock,
  JobTitle,
  RequirementIcon,
  RequirementItem,
  SalaryAmount,
  SalaryPeriodText,
  SectionTitle,
  SideCard,
  SideCardContent,
  StickyBox,
  SummaryText,
  TitleRow,
  UrgentBoltIcon,
  UrgentChip,
  VerifiedIcon,
} from './styled';

function Fact({
  icon,
  label,
  value,
  accent = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <FactRow>
      <FactAvatar>{icon}</FactAvatar>
      <FactBody>
        <FactLabel variant="body2" color="text.secondary" fontWeight={600}>
          {label}
        </FactLabel>
        <FactValue
          variant="body1"
          fontWeight={800}
          color={accent ? 'primary.main' : 'text.primary'}
        >
          {value}
        </FactValue>
      </FactBody>
    </FactRow>
  );
}

export function JobDetailView({ job }: { job: JobDetail }) {
  const { t } = useI18n();

  const salary = formatSalary(job);
  const shift = job.shift ? t(shiftKey(job.shift)) : null;
  const avatarLetter = (job.employerName || job.title).charAt(0).toUpperCase();

  const periodShort =
    job.salaryPeriod === 'YEAR'
      ? t('jobs.perYear')
      : job.salaryPeriod === 'WEEK'
        ? t('jobs.perWeek')
        : t('jobs.perHour');
  const periodFull =
    job.salaryPeriod === 'YEAR'
      ? t('jobs.perYearFull')
      : job.salaryPeriod === 'WEEK'
        ? t('jobs.perWeekFull')
        : t('jobs.perHourFull');

  return (
    <DetailContainer maxWidth="lg">
      <BackButton component={Link} href="/jobs" startIcon={<ArrowBackIcon />}>
        {t('jobs.backToJobs')}
      </BackButton>

      <Grid container spacing={5}>
        <Grid item xs={12} md={8}>
          <HeaderBlock>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={3}
              alignItems={{ xs: 'flex-start', sm: 'center' }}
            >
              <CompanyAvatar variant="rounded">{avatarLetter}</CompanyAvatar>
              <FlexGrowBox>
                <TitleRow direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                  <JobTitle variant="h3" component="h1" fontWeight={800}>
                    {job.title}
                  </JobTitle>
                  {job.urgent && (
                    <UrgentChip icon={<UrgentBoltIcon />} label={t('jobs.urgent')} size="small" />
                  )}
                </TitleRow>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  <Typography variant="subtitle1" fontWeight={750} color="text.primary">
                    {job.employerName || t('jobs.medicalEmployer')}
                  </Typography>
                  <VerifiedIcon color="primary" />
                  {job.city && (
                    <>
                      <DotSeparator color="text.secondary">·</DotSeparator>
                      <Typography color="text.secondary" fontWeight={600}>
                        {job.city}
                      </Typography>
                    </>
                  )}
                </Stack>
              </FlexGrowBox>
            </Stack>
          </HeaderBlock>

          <FactsGrid>
            <Fact
              icon={<AttachMoneyOutlinedIcon />}
              label={t('jobs.salary')}
              value={salary ? `${salary} / ${periodShort}` : t('jobs.negotiable')}
              accent
            />
            <Fact
              icon={<WorkOutlineOutlinedIcon />}
              label={t('jobs.employment')}
              value={t(employmentTypeKey(job.employmentType))}
            />
            {shift && (
              <Fact icon={<AccessTimeOutlinedIcon />} label={t('jobs.schedule')} value={shift} />
            )}
            {job.city && (
              <Fact icon={<LocationOnOutlinedIcon />} label={t('jobs.location')} value={job.city} />
            )}
            {job.experience && (
              <Fact
                icon={<WorkspacePremiumOutlinedIcon />}
                label={t('jobs.experience')}
                value={job.experience}
              />
            )}
            <Fact
              icon={<AutoAwesomeOutlinedIcon />}
              label={t('jobs.specialization')}
              value={job.specialization}
            />
          </FactsGrid>

          <Stack spacing={5}>
            {(job.summary || job.description) && (
              <Box>
                <SectionTitle variant="h5" fontWeight={800} gutterBottom>
                  {t('jobs.aboutTheRole')}
                </SectionTitle>
                {job.summary && <SummaryText variant="body1">{job.summary}</SummaryText>}
                {job.description && (
                  <DescriptionText variant="body1" hasSummary={!!job.summary}>
                    {job.description}
                  </DescriptionText>
                )}
              </Box>
            )}

            {job.requirements && job.requirements.length > 0 && (
              <Box>
                <SectionTitle variant="h5" fontWeight={800} gutterBottom>
                  {t('jobs.requirements')}
                </SectionTitle>
                <List disablePadding>
                  {job.requirements.map((r, i) => (
                    <RequirementItem key={i}>
                      <RequirementIcon>
                        <CheckIcon />
                      </RequirementIcon>
                      <ListItemText
                        primary={r}
                        primaryTypographyProps={{
                          color: 'text.primary',
                          fontWeight: 500,
                          fontSize: '1.05rem',
                          lineHeight: 1.5,
                        }}
                      />
                    </RequirementItem>
                  ))}
                </List>
              </Box>
            )}

            {job.benefits && job.benefits.length > 0 && (
              <Box>
                <BenefitsSectionTitle variant="h5" fontWeight={800} gutterBottom>
                  {t('jobs.whatWeOffer')}
                </BenefitsSectionTitle>
                <Stack direction="row" flexWrap="wrap" gap={1.5}>
                  {job.benefits.map((b, i) => (
                    <BenefitChip key={i} icon={<BenefitIcon />} label={b} />
                  ))}
                </Stack>
              </Box>
            )}
          </Stack>
        </Grid>

        <Grid item xs={12} md={4}>
          <StickyBox>
            <SideCard variant="outlined">
              <SideCardContent>
                <Typography color="text.secondary" fontWeight={650} fontSize="0.95rem" gutterBottom>
                  {t('jobs.compensation')}
                </Typography>
                <SalaryAmount variant="h3" fontWeight={800} color="primary.main">
                  {salary || t('jobs.negotiable')}
                </SalaryAmount>
                {salary && (
                  <SalaryPeriodText color="text.secondary" variant="body2" fontWeight={600}>
                    {periodFull}
                  </SalaryPeriodText>
                )}

                <ApplyStack spacing={2}>
                  <ApplySection jobId={job.id} />
                </ApplyStack>

                <CardFooter>
                  <Typography variant="body2" color="text.secondary" fontWeight={600}>
                    {job.publishedAt
                      ? t('jobs.posted', {
                          date: new Date(job.publishedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          }),
                        })
                      : t('jobs.postedRecently')}
                  </Typography>
                  <SaveJobButton jobId={job.id} size="medium" />
                </CardFooter>
              </SideCardContent>
            </SideCard>
          </StickyBox>
        </Grid>
      </Grid>
    </DetailContainer>
  );
}

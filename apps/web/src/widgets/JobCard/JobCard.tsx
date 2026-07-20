'use client';

import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import BoltIcon from '@mui/icons-material/Bolt';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import { Box, Stack, Typography } from '@mui/material';
import Link from 'next/link';

import { type JobSummary } from '@medboard/shared-types';

import { useI18n } from '../../i18n/I18nProvider';
import { employmentLabel, formatSalary, shiftLabel } from '../../lib/format';
import { SaveJobButton } from '../SaveJobButton';

import {
  ActionArea,
  BookmarkSlot,
  CardBody,
  CardRoot,
  ChipRow,
  ContentColumn,
  EmployerAvatar,
  FooterRow,
  JobTitle,
  MetaChip,
  RemoteChip,
  SalaryAmount,
  SalaryNegotiable,
  SalaryPeriodText,
  SpecializationChip,
  TitleBlock,
  UrgentChip,
} from './styled';

interface Props {
  job: JobSummary;
}

export function JobCard({ job }: Props) {
  const { t } = useI18n();
  const salary = formatSalary(job);
  const shift = shiftLabel(job.shift);

  const avatarLetter = (job.employerName || job.title).charAt(0).toUpperCase();
  const periodLabel =
    job.salaryPeriod === 'YEAR'
      ? t('jobs.perYear')
      : job.salaryPeriod === 'WEEK'
        ? t('jobs.perWeek')
        : t('jobs.perHour');

  return (
    <CardRoot variant="outlined">
      <BookmarkSlot>
        <SaveJobButton jobId={job.id} />
      </BookmarkSlot>
      <ActionArea component={Link} href={`/jobs/${job.id}`}>
        <CardBody>
          <Stack direction="row" spacing={2.5} alignItems="flex-start">
            <EmployerAvatar variant="rounded">{avatarLetter}</EmployerAvatar>
            <ContentColumn>
              <TitleBlock>
                <JobTitle variant="h6">{job.title}</JobTitle>
                <Typography variant="body2" color="text.secondary" fontWeight={600}>
                  {job.employerName || t('jobs.medicalEmployer')}
                </Typography>
              </TitleBlock>

              <ChipRow direction="row" spacing={1} useFlexGap flexWrap="wrap">
                {(job.city || job.country) && (
                  <MetaChip
                    icon={<LocationOnOutlinedIcon />}
                    label={[job.city, job.country].filter(Boolean).join(', ')}
                    size="small"
                    variant="outlined"
                  />
                )}
                <MetaChip
                  icon={<WorkOutlineOutlinedIcon />}
                  label={employmentLabel(job.employmentType)}
                  size="small"
                  variant="outlined"
                />
                {shift && (
                  <MetaChip
                    icon={<AccessTimeOutlinedIcon />}
                    label={shift}
                    size="small"
                    variant="outlined"
                  />
                )}
                {job.remote && <RemoteChip label={t('jobs.remote')} size="small" />}
                {job.urgent && <UrgentChip icon={<BoltIcon />} label={t('jobs.urgent')} size="small" />}
              </ChipRow>
            </ContentColumn>
          </Stack>

          <FooterRow>
            <Box>
              {salary ? (
                <SalaryAmount component="span">
                  {salary}{' '}
                  <SalaryPeriodText component="span">/ {periodLabel}</SalaryPeriodText>
                </SalaryAmount>
              ) : (
                <SalaryNegotiable component="span">{t('jobs.salaryNegotiable')}</SalaryNegotiable>
              )}
            </Box>

            <SpecializationChip label={job.specialization} size="small" />
          </FooterRow>
        </CardBody>
      </ActionArea>
    </CardRoot>
  );
}

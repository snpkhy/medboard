'use client';

import { type JobSummary } from '@medboard/shared-types';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import BoltIcon from '@mui/icons-material/Bolt';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import { Box, Stack } from '@mui/material';
import Link from 'next/link';


import { employmentTypeKey, shiftKey } from '../../application/jobs/job-filter-options';
import { useI18n } from '../../i18n/I18nProvider';
import { formatSalary, relativePosted, salaryPeriodKeys } from '../../lib/format';
import { getSpecializationLabel } from '../../lib/specializations';
import { SaveJobButton } from '../SaveJobButton';

import {
  ActionArea,
  BookmarkSlot,
  CardBody,
  CardRoot,
  ChipRow,
  ContentColumn,
  EmployerAvatar,
  EmployerName,
  FooterRow,
  JobTitle,
  MetaChip,
  PostedText,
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
  const { t, locale } = useI18n();
  const salary = formatSalary(job, locale);
  const posted = relativePosted(job.publishedAt, locale);

  const avatarLetter = (job.employerName || job.title).charAt(0).toUpperCase();
  const periodLabel = t(salaryPeriodKeys(job.salaryPeriod).short);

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
                <EmployerName variant="body2">
                  {job.employerName || t('jobs.medicalEmployer')}
                </EmployerName>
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
                  label={t(employmentTypeKey(job.employmentType))}
                  size="small"
                  variant="outlined"
                />
                {job.shift && (
                  <MetaChip
                    icon={<AccessTimeOutlinedIcon />}
                    label={t(shiftKey(job.shift))}
                    size="small"
                    variant="outlined"
                  />
                )}
                {job.remote && <RemoteChip label={t('jobs.remote')} size="small" />}
                {job.urgent && (
                  <UrgentChip icon={<BoltIcon />} label={t('jobs.urgent')} size="small" />
                )}
              </ChipRow>
            </ContentColumn>
          </Stack>

          <FooterRow>
            <Box>
              {salary ? (
                <SalaryAmount component="span">
                  {salary} <SalaryPeriodText component="span">/ {periodLabel}</SalaryPeriodText>
                </SalaryAmount>
              ) : (
                <SalaryNegotiable component="span">{t('jobs.salaryNegotiable')}</SalaryNegotiable>
              )}
            </Box>

            <Stack direction="row" spacing={1.5} alignItems="center">
              {posted && <PostedText component="span">{posted}</PostedText>}
              <SpecializationChip
                label={getSpecializationLabel(job.specialization, t)}
                size="small"
              />
            </Stack>
          </FooterRow>
        </CardBody>
      </ActionArea>
    </CardRoot>
  );
}

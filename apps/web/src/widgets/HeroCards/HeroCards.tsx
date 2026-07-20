'use client';

import React from 'react';

import { useI18n } from '../../i18n/I18nProvider';

import {
  AvailableDot,
  AvailablePill,
  AvailableText,
  CandidateAvatar,
  CandidateCard,
  CardBody,
  CardSubtitle,
  CardTitle,
  JobAvatar,
  JobCard,
  Root,
  SalaryBlock,
  SalaryText,
} from './styled';

export default function HeroCards() {
  const { t } = useI18n();
  return (
    <Root>
      <JobCard>
        <JobAvatar>BH</JobAvatar>

        <CardBody>
          <CardTitle>ICU Registered Nurse</CardTitle>
          <CardSubtitle>Beacon Hill Medical Center</CardSubtitle>
        </CardBody>

        <SalaryBlock>
          <SalaryText>$96k-</SalaryText>
          <SalaryText>$124k</SalaryText>
        </SalaryBlock>
      </JobCard>

      <CandidateCard>
        <CandidateAvatar>JW</CandidateAvatar>

        <CardBody>
          <CardTitle>James Whitfield</CardTitle>

          <AvailablePill>
            <AvailableDot />
            <AvailableText>{t('auth.availableNow')}</AvailableText>
          </AvailablePill>
        </CardBody>
      </CandidateCard>
    </Root>
  );
}

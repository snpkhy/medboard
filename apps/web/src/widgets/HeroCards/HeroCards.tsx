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
        <JobAvatar>MC</JobAvatar>

        <CardBody>
          <CardTitle>{t('landing.heroJobTitle')}</CardTitle>
          <CardSubtitle>{t('landing.heroJobOrg')}</CardSubtitle>
        </CardBody>

        <SalaryBlock>
          <SalaryText>{t('landing.heroSalaryValue')}</SalaryText>
        </SalaryBlock>
      </JobCard>

      <CandidateCard>
        <CandidateAvatar>OM</CandidateAvatar>

        <CardBody>
          <CardTitle>{t('landing.heroProName')}</CardTitle>

          <AvailablePill>
            <AvailableDot />
            <AvailableText>{t('auth.availableNow')}</AvailableText>
          </AvailablePill>
        </CardBody>
      </CandidateCard>
    </Root>
  );
}

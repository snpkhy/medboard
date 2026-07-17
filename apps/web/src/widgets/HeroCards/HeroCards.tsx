import React from 'react';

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
            <AvailableText>Available now</AvailableText>
          </AvailablePill>
        </CardBody>
      </CandidateCard>
    </Root>
  );
}

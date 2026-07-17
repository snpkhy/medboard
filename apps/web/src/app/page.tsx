import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { Box, Button } from '@mui/material';
import Link from 'next/link';

import { SPECIALIZATIONS } from '@medboard/shared-types';

import { Logo } from '../ui-kit/Logo';
import { Monogram } from '../ui-kit/Monogram';
import { Footer } from '../widgets/Footer';
import { LandingHeaderActions } from '../widgets/LandingHeaderActions';

import {
  AudienceBody,
  AudienceBusinessIcon,
  AudienceCard,
  AudienceCta,
  AudienceCtaArrow,
  AudienceGrid,
  AudienceHospitalIcon,
  AudienceIconBadge,
  AudienceTitle,
  AvailableDot,
  AvailablePill,
  CardHeaderRow,
  CardTitleBlock,
  CtaActions,
  CtaCard,
  CtaPrimaryButton,
  CtaSecondaryButton,
  CtaSection,
  CtaSubtitle,
  CtaTextBlock,
  CtaTitle,
  HeaderNav,
  HeaderNavLink,
  HeaderSpacer,
  HeroBackdrop,
  HeroContainer,
  HeroCtaRow,
  HeroJobCard,
  HeroOutlinedButton,
  HeroSection,
  HeroSubtitle,
  HeroTitle,
  HeroVisual,
  HowSection,
  HowStepBody,
  HowStepCard,
  HowStepIconBadge,
  HowStepNumber,
  HowStepsRow,
  HowStepTitle,
  HowStepTop,
  JobCardFooter,
  JobCardOrg,
  JobCardTitle,
  JobTag,
  JobTagRow,
  LandingHeader,
  LandingHeaderContainer,
  LogoStrip,
  LogoStripItem,
  LogoStripItems,
  LogoStripLabel,
  LogoStripName,
  ProAvatar,
  ProCard,
  ProName,
  ProRole,
  SalaryLabel,
  SalaryUnit,
  SalaryValue,
  SectionIntro,
  SectionSubtitle,
  SectionTitle,
  SpecialtyArrow,
  SpecialtyGrid,
  SpecialtyIntro,
  SpecialtyName,
  SpecialtySection,
  SpecialtyTile,
  StatBlock,
  StatDivider,
  StatLabel,
  StatsRow,
  StatValue,
  StepCheckIcon,
  StepPersonIcon,
  StepSearchIcon,
  TrustChip,
  TrustChipIcon,
  UrgentBadge,
  VerifiedPill,
  VerifiedPillIcon,
  VerifiedPillText,
} from './styled';

const SPECIALTIES = SPECIALIZATIONS.slice(0, 8);

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <StatBlock>
      <StatValue>{value}</StatValue>
      <StatLabel>{label}</StatLabel>
    </StatBlock>
  );
}

function HowStep({ n, icon, title, body }: { n: string; icon: React.ReactNode; title: string; body: string }) {
  return (
    <HowStepCard>
      <HowStepTop>
        <HowStepIconBadge>{icon}</HowStepIconBadge>
        <HowStepNumber>{n}</HowStepNumber>
      </HowStepTop>
      <HowStepTitle>{title}</HowStepTitle>
      <HowStepBody>{body}</HowStepBody>
    </HowStepCard>
  );
}

export default function HomePage() {
  return (
    <Box>

      <LandingHeader component="header">
        <LandingHeaderContainer maxWidth="xl">
          <Logo size={26} />
          <HeaderNav component="nav">
            {([
              ['For professionals', '/jobs'],
              ['For clinics', '/register'],
              ['How it works', '#how-it-works'],
            ] as const).map(([label, href]) => (
              <HeaderNavLink key={label} component={Link} href={href}>
                {label}
              </HeaderNavLink>
            ))}
          </HeaderNav>
          <HeaderSpacer />
          <LandingHeaderActions />
        </LandingHeaderContainer>
      </LandingHeader>

      <HeroSection component="section">
        <HeroContainer maxWidth="xl">

          <Box>
            <TrustChip>
              <TrustChipIcon />
              Trusted by 2,400+ verified clinics
            </TrustChip>

            <HeroTitle variant="h1">
              The marketplace where healthcare finds its people.
            </HeroTitle>

            <HeroSubtitle>
              Medboard connects doctors, nurses, and specialists with clinics
              and hospitals that need them — verified, transparent, and built
              for medicine.
            </HeroSubtitle>

            <HeroCtaRow>
              <Button
                component={Link}
                href="/jobs"
                variant="contained"
                size="large"
                startIcon={<SearchRoundedIcon />}
              >
                Find a job
              </Button>
              <HeroOutlinedButton
                component={Link}
                href="/register"
                variant="outlined"
                size="large"
                startIcon={<PeopleOutlineRoundedIcon />}
              >
                Hire staff
              </HeroOutlinedButton>
            </HeroCtaRow>

            <StatsRow>
              <Stat value="18k+" label="Open vacancies" />
              <StatDivider orientation="vertical" flexItem />
              <Stat value="46k+" label="Verified pros" />
              <StatDivider orientation="vertical" flexItem />
              <Stat value="48 hr" label="Avg. time to hire" />
            </StatsRow>
          </Box>

          <HeroVisual>

            <HeroBackdrop />

            <HeroJobCard>
              <CardHeaderRow>
                <Monogram name="Beacon Hill Medical Center" size={46} />
                <CardTitleBlock>
                  <JobCardTitle>
                    ICU Registered Nurse
                  </JobCardTitle>
                  <JobCardOrg>
                    Beacon Hill Medical Center
                  </JobCardOrg>
                </CardTitleBlock>
                <UrgentBadge>
                  Urgent
                </UrgentBadge>
              </CardHeaderRow>
              <JobTagRow>
                {['Boston, MA', 'Full-time', 'Night'].map((t) => (
                  <JobTag key={t}>
                    {t}
                  </JobTag>
                ))}
              </JobTagRow>
              <JobCardFooter>
                <Box>
                  <SalaryLabel>Salary</SalaryLabel>
                  <SalaryValue>
                    $96k–$124k
                    <SalaryUnit component="span">
                      /yr
                    </SalaryUnit>
                  </SalaryValue>
                </Box>
              </JobCardFooter>
            </HeroJobCard>

            <ProCard>
              <CardHeaderRow>
                <ProAvatar>
                  JW
                </ProAvatar>
                <Box>
                  <ProName>
                    James Whitfield
                  </ProName>
                  <ProRole>
                    Critical Care RN · BSN
                  </ProRole>
                </Box>
              </CardHeaderRow>
              <AvailablePill>
                <AvailableDot />
                Available now
              </AvailablePill>
            </ProCard>

            <VerifiedPill>
              <VerifiedPillIcon />
              <VerifiedPillText component="span">
                License verified
              </VerifiedPillText>
            </VerifiedPill>
          </HeroVisual>
        </HeroContainer>
      </HeroSection>

      <LogoStrip maxWidth="xl">
        <LogoStripLabel>
          Hiring across leading health systems
        </LogoStripLabel>
        <LogoStripItems>
          {[
            'Beacon Hill Medical',
            'Riverside Children\'s',
            'Summit Cardiology',
            'Harbor View Health',
            'Lakeside Surgical',
          ].map((c) => (
            <LogoStripItem key={c}>
              <Monogram name={c} size={30} radius={9} />
              <LogoStripName>{c}</LogoStripName>
            </LogoStripItem>
          ))}
        </LogoStripItems>
      </LogoStrip>

      <AudienceGrid maxWidth="xl">
        <AudienceCard href="/jobs" tint="#EDF2F9">
          <AudienceIconBadge>
            <AudienceHospitalIcon />
          </AudienceIconBadge>
          <AudienceTitle variant="h4">
            For healthcare professionals
          </AudienceTitle>
          <AudienceBody>
            Browse vetted vacancies with transparent pay, set your availability,
            and let the right clinics come to you.
          </AudienceBody>
          <AudienceCta>
            Find a job <AudienceCtaArrow />
          </AudienceCta>
        </AudienceCard>

        <AudienceCard href="/register" tint="#F6F8FB">
          <AudienceIconBadge>
            <AudienceBusinessIcon />
          </AudienceIconBadge>
          <AudienceTitle variant="h4">
            For clinics &amp; hospitals
          </AudienceTitle>
          <AudienceBody>
            Search a pool of credential-verified professionals by specialty,
            experience, and real-time availability.
          </AudienceBody>
          <AudienceCta>
            Hire staff <AudienceCtaArrow />
          </AudienceCta>
        </AudienceCard>
      </AudienceGrid>

      <HowSection id="how-it-works" maxWidth="xl">
        <SectionIntro>
          <SectionTitle variant="h2">
            From search to signed in days, not months
          </SectionTitle>
          <SectionSubtitle>
            A single workflow that respects how clinical hiring actually works.
          </SectionSubtitle>
        </SectionIntro>
        <HowStepsRow>
          <HowStep
            n="01"
            icon={<StepPersonIcon />}
            title="Build a verified profile"
            body="Add your license, certifications, and availability. We verify credentials so clinics trust what they see."
          />
          <HowStep
            n="02"
            icon={<StepSearchIcon />}
            title="Match on what matters"
            body="Filter by specialty, shift, location, and pay. Real numbers up front — no recruiter run-around."
          />
          <HowStep
            n="03"
            icon={<StepCheckIcon />}
            title="Connect and get hired"
            body="Message directly, schedule interviews, and accept offers — all inside one secure place."
          />
        </HowStepsRow>
      </HowSection>

      <SpecialtySection maxWidth="xl">
        <SpecialtyIntro>
          <SectionTitle variant="h2">
            Explore roles by specialty
          </SectionTitle>
        </SpecialtyIntro>
        <SpecialtyGrid>
          {SPECIALTIES.map((s) => (
            <SpecialtyTile
              key={s}
              href={`/jobs?specializations=${encodeURIComponent(s)}`}
            >
              <SpecialtyName component="span">
                {s}
              </SpecialtyName>
              <SpecialtyArrow />
            </SpecialtyTile>
          ))}
        </SpecialtyGrid>
      </SpecialtySection>

      <CtaSection maxWidth="xl">
        <CtaCard>
          <CtaTextBlock>
            <CtaTitle variant="h2">
              Ready when you are.
            </CtaTitle>
            <CtaSubtitle>
              Join thousands of clinicians and clinics already hiring on Medboard.
            </CtaSubtitle>
          </CtaTextBlock>
          <CtaActions>
            <CtaPrimaryButton component={Link} href="/jobs" size="large">
              Find a job
            </CtaPrimaryButton>
            <CtaSecondaryButton
              component={Link}
              href="/register"
              size="large"
              endIcon={<ArrowForwardRoundedIcon />}
            >
              Hire staff
            </CtaSecondaryButton>
          </CtaActions>
        </CtaCard>
      </CtaSection>

      <Footer />
    </Box>
  );
}

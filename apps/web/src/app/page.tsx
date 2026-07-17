'use client';

import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { Box, Button } from '@mui/material';
import Link from 'next/link';

import { SPECIALIZATIONS } from '@medboard/shared-types';

import { useI18n } from '../i18n/I18nProvider';
import { LanguageSwitcher } from '../ui-kit/LanguageSwitcher';
import { Logo } from '../ui-kit/Logo';
import { Monogram } from '../ui-kit/Monogram';
import { ThemeToggle } from '../ui-kit/ThemeToggle';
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
  const { t } = useI18n();
  return (
    <Box>

      <LandingHeader component="header">
        <LandingHeaderContainer maxWidth="xl">
          <Logo size={26} />
          <HeaderNav component="nav">
            {([
              [t('landing.forProfessionals'), '/jobs'],
              [t('landing.forClinics'), '/register'],
              [t('landing.howItWorks'), '#how-it-works'],
            ] as const).map(([label, href]) => (
              <HeaderNavLink key={href} component={Link} href={href}>
                {label}
              </HeaderNavLink>
            ))}
          </HeaderNav>
          <HeaderSpacer />
          <LanguageSwitcher size="small" />
          <ThemeToggle size="small" />
          <LandingHeaderActions />
        </LandingHeaderContainer>
      </LandingHeader>

      <HeroSection component="section">
        <HeroContainer maxWidth="xl">

          <Box>
            <TrustChip>
              <TrustChipIcon />
              {t('landing.trustBadge')}
            </TrustChip>

            <HeroTitle variant="h1">
              {t('landing.heroTitle')}
            </HeroTitle>

            <HeroSubtitle>
              {t('landing.heroSubtitle')}
            </HeroSubtitle>

            <HeroCtaRow>
              <Button
                component={Link}
                href="/jobs"
                variant="contained"
                size="large"
                startIcon={<SearchRoundedIcon />}
              >
                {t('landing.findJob')}
              </Button>
              <HeroOutlinedButton
                component={Link}
                href="/register"
                variant="outlined"
                size="large"
                startIcon={<PeopleOutlineRoundedIcon />}
              >
                {t('landing.hireStaff')}
              </HeroOutlinedButton>
            </HeroCtaRow>

            <StatsRow>
              <Stat value="18k+" label={t('landing.statVacancies')} />
              <StatDivider orientation="vertical" flexItem />
              <Stat value="46k+" label={t('landing.statPros')} />
              <StatDivider orientation="vertical" flexItem />
              <Stat value="48 hr" label={t('landing.statTimeToHire')} />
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
                  {t('landing.heroUrgent')}
                </UrgentBadge>
              </CardHeaderRow>
              <JobTagRow>
                {['Boston, MA', 'Full-time', 'Night'].map((tag) => (
                  <JobTag key={tag}>
                    {tag}
                  </JobTag>
                ))}
              </JobTagRow>
              <JobCardFooter>
                <Box>
                  <SalaryLabel>{t('landing.heroSalary')}</SalaryLabel>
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
                {t('landing.availableNow')}
              </AvailablePill>
            </ProCard>

            <VerifiedPill>
              <VerifiedPillIcon />
              <VerifiedPillText component="span">
                {t('landing.licenseVerified')}
              </VerifiedPillText>
            </VerifiedPill>
          </HeroVisual>
        </HeroContainer>
      </HeroSection>

      <LogoStrip maxWidth="xl">
        <LogoStripLabel>
          {t('landing.logoStripLabel')}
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
        <AudienceCard href="/jobs">
          <AudienceIconBadge>
            <AudienceHospitalIcon />
          </AudienceIconBadge>
          <AudienceTitle variant="h4">
            {t('landing.audienceProTitle')}
          </AudienceTitle>
          <AudienceBody>
            {t('landing.audienceProBody')}
          </AudienceBody>
          <AudienceCta>
            {t('landing.findJob')} <AudienceCtaArrow />
          </AudienceCta>
        </AudienceCard>

        <AudienceCard href="/register">
          <AudienceIconBadge>
            <AudienceBusinessIcon />
          </AudienceIconBadge>
          <AudienceTitle variant="h4">
            {t('landing.audienceClinicTitle')}
          </AudienceTitle>
          <AudienceBody>
            {t('landing.audienceClinicBody')}
          </AudienceBody>
          <AudienceCta>
            {t('landing.hireStaff')} <AudienceCtaArrow />
          </AudienceCta>
        </AudienceCard>
      </AudienceGrid>

      <HowSection id="how-it-works" maxWidth="xl">
        <SectionIntro>
          <SectionTitle variant="h2">
            {t('landing.howTitle')}
          </SectionTitle>
          <SectionSubtitle>
            {t('landing.howSubtitle')}
          </SectionSubtitle>
        </SectionIntro>
        <HowStepsRow>
          <HowStep
            n="01"
            icon={<StepPersonIcon />}
            title={t('landing.step1Title')}
            body={t('landing.step1Body')}
          />
          <HowStep
            n="02"
            icon={<StepSearchIcon />}
            title={t('landing.step2Title')}
            body={t('landing.step2Body')}
          />
          <HowStep
            n="03"
            icon={<StepCheckIcon />}
            title={t('landing.step3Title')}
            body={t('landing.step3Body')}
          />
        </HowStepsRow>
      </HowSection>

      <SpecialtySection maxWidth="xl">
        <SpecialtyIntro>
          <SectionTitle variant="h2">
            {t('landing.specialtyTitle')}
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
              {t('landing.ctaTitle')}
            </CtaTitle>
            <CtaSubtitle>
              {t('landing.ctaSubtitle')}
            </CtaSubtitle>
          </CtaTextBlock>
          <CtaActions>
            <CtaPrimaryButton component={Link} href="/jobs" size="large">
              {t('landing.findJob')}
            </CtaPrimaryButton>
            <CtaSecondaryButton
              component={Link}
              href="/register"
              size="large"
              endIcon={<ArrowForwardRoundedIcon />}
            >
              {t('landing.hireStaff')}
            </CtaSecondaryButton>
          </CtaActions>
        </CtaCard>
      </CtaSection>

      <Footer />
    </Box>
  );
}

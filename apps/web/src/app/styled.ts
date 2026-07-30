'use client';

import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import LocalHospitalRoundedIcon from '@mui/icons-material/LocalHospitalRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';
import { Box, Button, Container, Divider, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import Link from 'next/link';

/* ------------------------------------------------------------------ */
/* Landing — stats                                                      */
/* ------------------------------------------------------------------ */

export const StatBlock = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', flexDirection: 'column', gap: 0.4 }),
);

export const StatValue = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontWeight: 800,
    fontSize: { xs: 26, md: 30 },
    letterSpacing: '-0.03em',
    fontVariantNumeric: 'tabular-nums',
    lineHeight: 1,
  }),
);

export const StatLabel = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'brand.muted', fontSize: 14 }),
);

export const StatDivider = styled(Divider)(({ theme }) =>
  theme.unstable_sx({ height: 38, alignSelf: 'center' }),
);

/* ------------------------------------------------------------------ */
/* Landing — "how it works" step cards                                  */
/* ------------------------------------------------------------------ */

export const HowStepCard = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    flex: 1,
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: '18px',
    p: 3,
    boxShadow: '0 1px 2px rgba(30,50,80,0.06)',
  }),
);

export const HowStepTop = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }),
);

export const HowStepIconBadge = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: 46,
    height: 46,
    borderRadius: '14px',
    bgcolor: 'brand.tint',
    color: 'brand.tintText',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  }),
);

export const HowStepNumber = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontWeight: 800,
    fontSize: 28,
    color: 'text.disabled',
    fontVariantNumeric: 'tabular-nums',
  }),
);

export const HowStepTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 750, fontSize: 18, mt: 2 }),
);

export const HowStepBody = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'text.secondary', fontSize: '0.9063rem', lineHeight: 1.5, mt: 0.9 }),
);

export const StepPersonIcon = styled(PersonOutlineRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 24 }),
);

export const StepSearchIcon = styled(SearchRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 24 }),
);

export const StepCheckIcon = styled(CheckCircleOutlineRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 24 }),
);

/* ------------------------------------------------------------------ */
/* Landing — sticky header                                              */
/* ------------------------------------------------------------------ */

export const LandingHeader = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    position: 'sticky',
    top: 0,
    zIndex: 30,
    height: 70,
    background: theme.palette.mode === 'dark' ? 'rgba(14,20,32,0.8)' : 'rgba(255,255,255,0.8)',
    backdropFilter: 'saturate(1.4) blur(12px)',
    borderBottom: '1px solid',
    borderColor: 'divider',
  }),
) as typeof Box;

export const LandingHeaderContainer = styled(Container)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    height: '100%',
    gap: 2.5,
    px: { xs: 2.25, md: 3.5 },
  }),
);

export const HeaderNav = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: { xs: 'none', md: 'flex' }, gap: 1, ml: 2.25 }),
) as typeof Box;

export const HeaderNavLink = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    textDecoration: 'none',
    px: 1.75,
    py: 1.1,
    borderRadius: 999,
    fontSize: '0.9375rem',
    fontWeight: 600,
    color: 'text.secondary',
    cursor: 'pointer',
    transition: 'all 0.14s',
    '&:hover': { bgcolor: 'brand.canvas', color: 'text.primary' },
  }),
) as typeof Typography;

export const HeaderSpacer = styled(Box)(({ theme }) => theme.unstable_sx({ flex: 1 }));

/* ------------------------------------------------------------------ */
/* Landing — hero                                                       */
/* ------------------------------------------------------------------ */

export const HeroSection = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    position: 'relative',
    overflow: 'hidden',
    py: { xs: 5, md: 8 },
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      // Subtle brand glow; muted on dark so it reads as depth, not a spotlight.
      background:
        theme.palette.mode === 'dark'
          ? 'radial-gradient(120% 90% at 88% -10%, rgba(82,134,206,0.12) 0%, transparent 55%), radial-gradient(90% 80% at 50% 120%, rgba(82,134,206,0.08) 0%, transparent 60%)'
          : 'radial-gradient(120% 90% at 88% -10%, #D8E4F0 0%, transparent 55%), radial-gradient(90% 80% at 50% 120%, #EDF2F9 0%, transparent 60%)',
      pointerEvents: 'none',
    },
  }),
) as typeof Box;

export const HeroContainer = styled(Container)(({ theme }) =>
  theme.unstable_sx({
    position: 'relative',
    zIndex: 1,
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: '1.05fr 0.95fr' },
    gap: { xs: 4, md: 7 },
    alignItems: 'center',
    px: { xs: 2.25, md: 3.5 },
  }),
);

export const TrustChip = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
    color: 'brand.tintText',
    fontSize: '0.8438rem',
    fontWeight: 650,
    px: 1.75,
    py: 0.9,
    borderRadius: 999,
    boxShadow: '0 1px 2px rgba(30,50,80,0.06)',
  }),
);

export const TrustChipIcon = styled(VerifiedUserRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 16 }),
);

export const HeroTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: { xs: 38, sm: 48, md: 'clamp(38px, 4.6vw, 60px)' },
    mt: 2.75,
    maxWidth: '14ch',
  }),
);

export const HeroSubtitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: { xs: 16, md: 'clamp(16px, 1.6vw, 19px)' },
    lineHeight: 1.55,
    color: 'text.secondary',
    mt: 2.5,
    maxWidth: '46ch',
  }),
);

export const HeroCtaRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', gap: 1.5, mt: 3.75, flexWrap: 'wrap' }),
);

export const HeroOutlinedButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    borderColor: 'divider',
    color: 'text.primary',
    '&:hover': { borderColor: 'brand.borderStrong', bgcolor: 'brand.canvas' },
  }),
) as typeof Button;

export const StatsRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    gap: { xs: 2, md: 3.25 },
    mt: 5,
  }),
);

/* ------------------------------------------------------------------ */
/* Landing — hero visual (floating cards)                               */
/* ------------------------------------------------------------------ */

export const HeroVisual = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    position: 'relative',
    minHeight: { xs: 300, md: 380 },
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }),
);

export const HeroBackdrop = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    position: 'absolute',
    inset: '6% 2%',
    borderRadius: '40px',
    background: 'linear-gradient(150deg, #2B4C7E, #1D3461)',
    boxShadow: '0 12px 40px rgba(27,52,97,0.25)',
    transform: 'rotate(-3deg)',
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      borderRadius: '40px',
      opacity: 0.5,
      background: 'radial-gradient(80% 60% at 20% 10%, rgba(255,255,255,0.18), transparent 60%)',
    },
  }),
);

export const HeroJobCard = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    position: 'relative',
    zIndex: 2,
    width: { xs: '80%', md: 330 },
    bgcolor: 'background.paper',
    borderRadius: '18px',
    border: `1px solid ${theme.palette.divider}`,
    boxShadow: '0 1px 2px rgba(30,50,80,0.06)',
    p: 2.25,
    transform: 'rotate(-1.5deg)',
  }),
);

export const CardHeaderRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', gap: 1.5, alignItems: 'center' }),
);

export const CardTitleBlock = styled(Box)(({ theme }) =>
  theme.unstable_sx({ flex: 1, minWidth: 0 }),
);

export const JobCardTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 750, fontSize: 16 }),
);

export const JobCardOrg = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'brand.muted', fontSize: 13 }),
);

export const UrgentBadge = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '0.78rem',
    fontWeight: 650,
    px: 1.25,
    py: 0.5,
    borderRadius: '8px',
    bgcolor: 'error.light',
    color: 'error.main',
    flexShrink: 0,
  }),
);

export const JobTagRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', gap: 0.9, flexWrap: 'wrap', mt: 1.75 }),
);

export const JobTag = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '0.78rem',
    fontWeight: 650,
    px: 1.25,
    py: 0.5,
    borderRadius: '8px',
    bgcolor: 'brand.canvas',
    border: `1px solid ${theme.palette.brand.tint}`,
    color: 'text.secondary',
  }),
);

export const JobCardFooter = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    mt: 1.75,
  }),
);

export const SalaryLabel = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'brand.muted', fontSize: 12 }),
);

export const SalaryValue = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontWeight: 800,
    fontSize: 19,
    color: 'brand.tintText',
    fontVariantNumeric: 'tabular-nums',
  }),
);

export const SalaryUnit = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: 12, fontWeight: 600, color: 'brand.muted' }),
) as typeof Typography;

export const ProCard = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: { xs: 'none', md: 'block' },
    position: 'absolute',
    zIndex: 3,
    right: '-2%',
    bottom: '6%',
    width: 230,
    bgcolor: 'background.paper',
    borderRadius: '18px',
    border: `1px solid ${theme.palette.divider}`,
    boxShadow: '0 1px 2px rgba(30,50,80,0.06)',
    p: 2,
    transform: 'rotate(3deg)',
  }),
);

export const ProAvatar = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: 48,
    height: 48,
    borderRadius: '50%',
    bgcolor: 'brand.tint',
    color: 'primary.main',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: 16,
    flexShrink: 0,
  }),
);

export const ProName = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 750, fontSize: 15 }),
);

export const ProRole = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'brand.muted', fontSize: 12.5 }),
);

export const AvailablePill = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    mt: 1.5,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.9,
    bgcolor: 'success.light',
    color: 'success.main',
    fontWeight: 700,
    fontSize: 13,
    px: 1.5,
    py: 0.6,
    borderRadius: 999,
  }),
);

export const AvailableDot = styled(Box)(({ theme }) =>
  theme.unstable_sx({ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }),
);

export const VerifiedPill = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: { xs: 'none', md: 'inline-flex' },
    position: 'absolute',
    zIndex: 4,
    top: '8%',
    left: '-2%',
    alignItems: 'center',
    gap: 1,
    bgcolor: 'background.paper',
    border: `1px solid ${theme.palette.divider}`,
    color: 'success.main',
    fontWeight: 700,
    fontSize: '0.8438rem',
    px: 1.75,
    py: 1.1,
    borderRadius: 999,
    boxShadow: '0 2px 6px rgba(30,50,80,0.06), 0 8px 24px rgba(30,50,80,0.06)',
  }),
);

export const VerifiedPillIcon = styled(CheckCircleOutlineRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 18 }),
);

export const VerifiedPillText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'text.primary', fontWeight: 700, fontSize: '0.8438rem' }),
) as typeof Typography;

/* ------------------------------------------------------------------ */
/* Landing — health systems strip                                       */
/* ------------------------------------------------------------------ */

export const LogoStrip = styled(Container)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    gap: 4.5,
    py: 3.25,
    flexWrap: 'wrap',
    borderTop: `1px solid `,
    mt: 3,
    px: { xs: 2.25, md: 3.5 },
  }),
);

export const LogoStripLabel = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'brand.muted', fontSize: 13, fontWeight: 600 }),
);

export const LogoStripItems = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', gap: 3.75, flexWrap: 'wrap', alignItems: 'center' }),
);

export const LogoStripItem = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    opacity: 0.7,
  }),
);

export const LogoStripName = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 700, fontSize: 14 }),
);

/* ------------------------------------------------------------------ */
/* Landing — audience cards                                             */
/* ------------------------------------------------------------------ */

export const AudienceGrid = styled(Container)(({ theme }) =>
  theme.unstable_sx({
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
    gap: 2.75,
    pt: 7,
    pb: 1,
    px: { xs: 2.25, md: 3.5 },
  }),
);

export const AudienceCard = styled(Link)(({ theme }) =>
  theme.unstable_sx({
    textDecoration: 'none',
    color: 'inherit',
    borderRadius: '26px',
    p: 4,
    border: `1px solid ${theme.palette.divider}`,
    // Theme-derived so the fade stays subtle in both modes (was a hardcoded
    // light tint that washed out the body text on dark).
    background: `linear-gradient(180deg, ${theme.palette.background.paper}, ${theme.palette.brand.tint})`,
    cursor: 'pointer',
    transition: 'transform 0.18s, box-shadow 0.18s, border-color 0.18s',
    '&:hover': {
      transform: 'translateY(-3px)',
      boxShadow: '0 12px 40px rgba(27,52,97,0.12), 0 2px 8px rgba(27,52,97,0.06)',
      borderColor: 'brand.tint',
    },
  }),
);

export const AudienceIconBadge = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: 56,
    height: 56,
    borderRadius: '16px',
    bgcolor: 'primary.main',
    color: '#fff',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 6px rgba(30,50,80,0.15)',
  }),
);

export const AudienceHospitalIcon = styled(LocalHospitalRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 26 }),
);

export const AudienceBusinessIcon = styled(BusinessRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 26 }),
);

export const AudienceTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: 23, mt: 2.5 }),
);

export const AudienceBody = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    color: 'text.secondary',
    fontSize: '0.97rem',
    lineHeight: 1.55,
    mt: 1.25,
    maxWidth: '42ch',
  }),
);

export const AudienceCta = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.9,
    mt: 2.5,
    fontWeight: 700,
    color: 'brand.tintText',
    fontSize: '0.9375rem',
  }),
);

export const AudienceCtaArrow = styled(ArrowForwardRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 16 }),
);

/* ------------------------------------------------------------------ */
/* Landing — sections ("how it works", specialties)                     */
/* ------------------------------------------------------------------ */

export const HowSection = styled(Container)(({ theme }) =>
  theme.unstable_sx({ pt: 9.5, px: { xs: 2.25, md: 3.5 }, scrollMarginTop: 90 }),
);

export const SectionIntro = styled(Box)(({ theme }) =>
  theme.unstable_sx({ textAlign: 'center', maxWidth: 640, mx: 'auto' }),
);

export const SectionTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: { xs: 26, md: 'clamp(26px, 3vw, 36px)' } }),
);

export const SectionSubtitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'text.secondary', fontSize: 16, mt: 1.5 }),
);

export const HowStepsRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    flexDirection: { xs: 'column', md: 'row' },
    gap: 2.5,
    mt: 4.75,
  }),
);

export const SpecialtySection = styled(Container)(({ theme }) =>
  theme.unstable_sx({ pt: 9.5, px: { xs: 2.25, md: 3.5 } }),
);

export const SpecialtyIntro = styled(Box)(({ theme }) =>
  theme.unstable_sx({ textAlign: 'center' }),
);

export const SpecialtyGrid = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'grid',
    gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
    gap: 1.5,
    mt: 4,
  }),
);

export const SpecialtyTile = styled(Link)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1.25,
    bgcolor: 'background.paper',
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: '12px',
    px: 2.25,
    py: 2,
    fontWeight: 650,
    fontSize: '0.9375rem',
    color: 'text.primary',
    textDecoration: 'none',
    transition: 'all 0.14s',
    '&:hover': {
      borderColor: 'primary.main',
      bgcolor: 'brand.tint',
      color: 'brand.tintText',
    },
  }),
);

export const SpecialtyName = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 'inherit', fontSize: 'inherit' }),
) as typeof Typography;

export const SpecialtyArrow = styled(ArrowForwardRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 16, color: 'brand.muted' }),
);

/* ------------------------------------------------------------------ */
/* Landing — bottom CTA                                                 */
/* ------------------------------------------------------------------ */

export const CtaSection = styled(Container)(({ theme }) =>
  theme.unstable_sx({ px: { xs: 2.25, md: 3.5 } }),
);

export const CtaCard = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    mt: 10,
    borderRadius: '26px',
    px: { xs: 4.25, md: 6.5 },
    py: { xs: 4.25, md: 6 },
    background: 'linear-gradient(135deg, #2B4C7E, #142543)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 3.75,
    flexWrap: 'wrap',
    position: 'relative',
    overflow: 'hidden',
    '&::after': {
      content: '""',
      position: 'absolute',
      right: -60,
      top: -60,
      width: 280,
      height: 280,
      borderRadius: '50%',
      background: 'rgba(255,255,255,0.06)',
      // Decorative only — must never swallow clicks on the CTA buttons under it.
      pointerEvents: 'none',
    },
  }),
);

export const CtaTextBlock = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    flexDirection: 'column',
    gap: 1,
    position: 'relative',
    zIndex: 1,
  }),
);

export const CtaTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: 28, color: '#fff' }),
);

export const CtaSubtitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'rgba(200,215,235,0.85)', fontSize: 16, maxWidth: 460 }),
);

export const CtaActions = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    gap: 1.5,
    flexWrap: 'wrap',
    position: 'relative',
    zIndex: 1,
  }),
);

export const CtaPrimaryButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'background.paper',
    color: 'brand.tintText',
    fontWeight: 700,
    '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' },
  }),
) as typeof Button;

export const CtaSecondaryButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'rgba(255,255,255,0.18)',
    color: '#fff',
    border: '1.5px solid rgba(255,255,255,0.7)',
    fontWeight: 700,
    '&:hover': {
      bgcolor: 'rgba(255,255,255,0.28)',
      borderColor: '#fff',
    },
  }),
) as typeof Button;

/* ------------------------------------------------------------------ */
/* error.tsx / not-found.tsx                                            */
/* ------------------------------------------------------------------ */

export const CenteredPage = styled(Container)(({ theme }) =>
  theme.unstable_sx({ py: { xs: 8, md: 14 }, textAlign: 'center' }),
);

export const ErrorIcon = styled(ErrorOutlineRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 56, color: 'error.main', mb: 2 }),
);

export const ErrorTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.02em', mb: 1.5 }),
);

export const PageLead = styled(Typography)(({ theme }) => theme.unstable_sx({ mb: 4 }));

export const CenteredActions = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', gap: 1.5, justifyContent: 'center' }),
);

export const WideButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ px: 4 }),
) as typeof Button;

export const NotFoundCode = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontWeight: 800,
    fontSize: { xs: 72, md: 96 },
    letterSpacing: '-0.04em',
    lineHeight: 1,
    color: 'primary.main',
    opacity: 0.25,
  }),
);

export const NotFoundTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.02em', mt: 1, mb: 1.5 }),
);

export const NotFoundActions = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap' }),
);

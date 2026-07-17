'use client';

import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import { Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

/* AuthLayout */

export const LayoutRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    minHeight: '100vh',
    width: '100%',
    bgcolor: 'background.paper',
  }),
);

export const BrandSlot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: { xs: 'none', md: 'flex' },
    width: { md: '40%' },
    flexShrink: 0,
  }),
);

export const FormSide = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    flexDirection: 'column',
    width: { xs: '100%', md: '60%' },
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    px: { xs: '24px', sm: '48px', lg: '64px' },
    bgcolor: 'background.paper',
  }),
);

export const FormSlot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: '100%',
    maxWidth: '420px',
    bgcolor: 'background.paper',
    p: 0,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  }),
);

/* AuthBrandPanel */

export const PanelRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    position: 'relative',
    width: '100%',
    height: '100%',
    minHeight: '100vh',
    background: 'linear-gradient(145deg, #1B2B5E 0%, #0F1A3A 100%)',
    color: '#ffffff',
    p: { xs: '40px', md: '48px 56px' },
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    overflow: 'hidden',
  }),
);

export const GlowTop = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    position: 'absolute',
    top: '-10%',
    right: '-10%',
    width: '350px',
    height: '350px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(91, 123, 232, 0.18) 0%, rgba(91, 123, 232, 0) 70%)',
    filter: 'blur(30px)',
    pointerEvents: 'none',
    zIndex: 0,
  }),
);

export const GlowMid = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    position: 'absolute',
    top: '15%',
    right: '-20%',
    width: '300px',
    height: '300px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(91, 123, 232, 0.12) 0%, rgba(91, 123, 232, 0) 70%)',
    filter: 'blur(40px)',
    pointerEvents: 'none',
    zIndex: 0,
  }),
);

export const PanelContent = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    justifyContent: 'space-between',
    flexGrow: 1,
  }),
);

export const BrandRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', alignItems: 'center', gap: '8px' }),
);

export const BrandMark = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: '28px',
    height: '28px',
    bgcolor: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(8px)',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  }),
);

export const BrandName = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '16px',
    fontWeight: 700,
    letterSpacing: '0.03em',
  }),
);

export const HeadlineBlock = styled(Box)(({ theme }) =>
  theme.unstable_sx({ my: 'auto', py: '40px' }),
);

export const Headline = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: { xs: '28px', md: '32px' },
    fontWeight: 800,
    lineHeight: 1.25,
    maxWidth: '280px',
    letterSpacing: '-0.02em',
  }),
);

export const PanelDescription = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: '14px',
    fontWeight: 400,
    lineHeight: 1.5,
    maxWidth: '280px',
    mt: '16px',
    mb: '28px',
  }),
);

/* AuthFormContainer */

export const ContainerRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: '100%',
    maxWidth: '420px',
    mx: 'auto',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    minHeight: { xs: 'auto', md: '100%' },
    py: { xs: '40px', md: '48px' },
  }),
);

export const BackRow = styled(Box)(({ theme }) => theme.unstable_sx({ mb: '20px' }));

export const BackLink = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    color: 'grey.400',
    fontSize: '12px',
    fontWeight: 600,
    transition: 'color 0.2s ease',
    '&:hover': {
      color: 'text.primary',
    },
  }),
) as typeof Box;

export const BackIcon = styled(ArrowBackIosNewIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: '12px' }),
);

export const TitleBlock = styled(Box)(({ theme }) => theme.unstable_sx({ mb: '8px' }));

export const Title = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '30px',
    fontWeight: 800,
    color: 'text.primary',
    lineHeight: 1.08,
  }),
);

export const Subtitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '13.5px',
    color: 'text.secondary',
    mt: '8px',
    fontWeight: 500,
  }),
);

export const SwitchRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    textAlign: 'center',
    mt: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
  }),
);

export const SwitchPrompt = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '13px',
    color: 'text.secondary',
    fontWeight: 500,
  }),
);

export const SwitchLink = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '13px',
    fontWeight: 700,
    color: 'primary.main',
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'underline',
    },
  }),
) as typeof Typography;

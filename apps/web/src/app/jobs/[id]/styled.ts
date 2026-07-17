'use client';

import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import BoltIcon from '@mui/icons-material/Bolt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  ListItem,
  ListItemIcon,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';

export const DetailContainer = styled(Container)(({ theme }) =>
  theme.unstable_sx({ py: { xs: 4, md: 6 } }),
);

export const BackButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    mb: 4,
    fontWeight: 700,
    color: 'text.secondary',
    '&:hover': { bgcolor: 'background.paper', color: 'text.primary' },
  }),
) as typeof Button;

export const HeaderBlock = styled(Box)(({ theme }) => theme.unstable_sx({ mb: 5 }));

export const CompanyAvatar = styled(Avatar)(({ theme }) =>
  theme.unstable_sx({
    width: { xs: 72, md: 84 },
    height: { xs: 72, md: 84 },
    bgcolor: 'brand.tint',
    color: 'primary.main',
    fontWeight: 800,
    fontSize: '2.5rem',
    borderRadius: 4,
  }),
);

export const FlexGrowBox = styled(Box)(({ theme }) => theme.unstable_sx({ flex: 1 }));

export const TitleRow = styled(Stack)(({ theme }) => theme.unstable_sx({ mb: 1.5 }));

export const JobTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.025em', lineHeight: 1.1 }),
) as typeof Typography;

export const UrgentBoltIcon = styled(BoltIcon)(({ theme }) =>
  theme.unstable_sx({ color: 'error.main' }),
);

export const UrgentChip = styled(Chip)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'error.light',
    color: 'error.main',
    fontWeight: 750,
    '& .MuiChip-icon': { color: 'error.main' },
  }),
);

export const DotSeparator = styled(Typography)(({ theme }) => theme.unstable_sx({ mx: 0.5 }));

export const VerifiedIcon = styled(VerifiedUserIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 18 }),
);

export const FactsGrid = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
    gap: { xs: 3, sm: 4 },
    mb: 6,
  }),
);

export const FactRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', alignItems: 'center', gap: 2 }),
);

export const FactAvatar = styled(Avatar)(({ theme }) =>
  theme.unstable_sx({
    width: 44,
    height: 44,
    bgcolor: 'background.paper',
    color: 'text.secondary',
    border: '1px solid',
    borderColor: 'divider',
    boxShadow: '0 1px 2px rgba(30,50,80,0.04)',
  }),
);

export const FactBody = styled(Box)(({ theme }) => theme.unstable_sx({ minWidth: 0 }));

export const FactLabel = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ lineHeight: 1.2, mb: 0.25 }),
);

export const FactValue = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.01em' }),
);

export const SectionTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.01em', mb: 2 }),
);

export const BenefitsSectionTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.01em', mb: 2.5 }),
);

export const SummaryText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'text.primary', lineHeight: 1.6, fontSize: '1.05rem' }),
);

export const DescriptionText = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'hasSummary',
})<{ hasSummary?: boolean }>(({ theme, hasSummary }) =>
  theme.unstable_sx({
    color: 'text.primary',
    lineHeight: 1.6,
    mt: hasSummary ? 2 : 0,
    whiteSpace: 'pre-line',
    fontSize: '1.05rem',
  }),
);

export const RequirementItem = styled(ListItem)(({ theme }) =>
  theme.unstable_sx({ px: 0, py: 0.75, alignItems: 'flex-start' }),
);

export const RequirementIcon = styled(ListItemIcon)(({ theme }) =>
  theme.unstable_sx({ minWidth: 36, mt: 0.5 }),
);

export const CheckIcon = styled(CheckCircleIcon)(({ theme }) =>
  theme.unstable_sx({ color: 'success.main', fontSize: 22 }),
);

export const BenefitIcon = styled(AutoAwesomeOutlinedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: '18px !important', color: 'primary.main' }),
);

export const BenefitChip = styled(Chip)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
    fontWeight: 650,
    color: 'text.primary',
    p: 1.5,
    borderRadius: 3,
    fontSize: '0.95rem',
  }),
);

export const StickyBox = styled(Box)(({ theme }) =>
  theme.unstable_sx({ position: 'sticky', top: 100 }),
);

export const SideCard = styled(Card)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 5, boxShadow: '0 4px 12px rgba(30,50,80,0.04)' }),
);

export const SideCardContent = styled(CardContent)(({ theme }) =>
  theme.unstable_sx({ p: { xs: 3, sm: 4 } }),
);

export const SalaryAmount = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.03em', mb: 0.5 }),
);

export const SalaryPeriodText = styled(Typography)(({ theme }) => theme.unstable_sx({ mb: 3 }));

export const ApplyStack = styled(Stack)(({ theme }) => theme.unstable_sx({ mt: 3 }));

export const CardFooter = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    mt: 3,
    pt: 3,
    borderTop: '1px solid',
    borderColor: 'divider',
  }),
);

export const BackSkeleton = styled(Skeleton)(({ theme }) => theme.unstable_sx({ mb: 4 }));

export const HeaderSkeletonRow = styled(Stack)(({ theme }) => theme.unstable_sx({ mb: 5 }));

export const AvatarSkeleton = styled(Skeleton)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 4 }),
);

export const FactsSkeleton = styled(Skeleton)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 3, mb: 4 }),
);

export const BodySkeleton = styled(Skeleton)(({ theme }) => theme.unstable_sx({ borderRadius: 3 }));

export const SideSkeleton = styled(Skeleton)(({ theme }) => theme.unstable_sx({ borderRadius: 5 }));

'use client';

import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Grid,
  Paper,
  Select,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';

export const StatCardPaper = styled(Paper)(({ theme }) =>
  theme.unstable_sx({
    p: 2.5,
    borderRadius: 3,
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    height: '100%',
  }),
);

export const StatIconBox = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'tint',
})<{ tint: string }>(({ theme, tint }) =>
  theme.unstable_sx({
    width: 46,
    height: 46,
    borderRadius: 2.5,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    bgcolor: tint,
    color: '#fff',
    flexShrink: 0,
  }),
);

export const StatTextBox = styled(Box)(({ theme }) => theme.unstable_sx({ minWidth: 0 }));

export const StatValue = styled(Typography)(({ theme }) => theme.unstable_sx({ lineHeight: 1.1 }));

export const PageBackground = styled(Box)(({ theme }) =>
  theme.unstable_sx({ bgcolor: 'background.default', minHeight: 'calc(100vh - 70px)' }),
);

export const DashboardContainer = styled(Container)(({ theme }) => theme.unstable_sx({ py: 5 }));

export const PageHeaderStack = styled(Stack)(({ theme }) => theme.unstable_sx({ mb: 4 }));

export const PageTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.03em' }),
);

export const PostJobButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ px: 3.5, py: 1.25, fontWeight: 700, borderRadius: 999 }),
) as typeof Button;

export const RoundedSkeleton = styled(Skeleton)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 3 }),
);

export const RoundedAlert = styled(Alert)(({ theme }) => theme.unstable_sx({ borderRadius: 3 }));

export const StatsGrid = styled(Grid)(({ theme }) => theme.unstable_sx({ mb: 4 }));

export const ColumnTitle = styled(Typography)(({ theme }) => theme.unstable_sx({ mb: 2 }));

export const JobListCard = styled(Card, {
  shouldForwardProp: (prop) => prop !== 'active',
})<{ active?: boolean }>(({ theme, active }) =>
  theme.unstable_sx({
    cursor: 'pointer',
    borderRadius: 3,
    borderColor: active ? 'primary.main' : 'divider',
    borderWidth: active ? 1.5 : 1,
    boxShadow: active ? '0 4px 18px rgba(43,76,126,0.08)' : 'none',
    bgcolor: 'background.paper',
    transition: 'all 0.15s ease-in-out',
    '&:hover': {
      borderColor: active ? 'primary.main' : 'grey.400',
      boxShadow: '0 4px 14px rgba(43,76,126,0.06)',
    },
  }),
);

export const JobCardContent = styled(CardContent)(({ theme }) => theme.unstable_sx({ p: 2.5 }));

export const JobCardHeader = styled(Stack)(({ theme }) => theme.unstable_sx({ mb: 1.5 }));

export const JobTitleBox = styled(Box)(({ theme }) =>
  theme.unstable_sx({ minWidth: 0, flex: 1, pr: 1 }),
);

export const TruncatedTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
);

export const JobStatusChip = styled(Chip, {
  shouldForwardProp: (prop) => prop !== 'chipBg' && prop !== 'chipColor',
})<{ chipBg: string; chipColor: string }>(({ theme, chipBg, chipColor }) =>
  theme.unstable_sx({
    bgcolor: chipBg,
    color: chipColor,
    fontWeight: 750,
    fontSize: '0.75rem',
    height: 24,
  }),
);

export const JobSummaryText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    mb: 2,
    display: { xs: 'none', sm: '-webkit-box' },
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  }),
);

export const JobCardDivider = styled(Divider)(({ theme }) => theme.unstable_sx({ my: 1.5 }));

export const PillActionButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ py: 0.5, px: 2, borderRadius: 999, fontSize: '0.75rem' }),
) as typeof Button;

export const SelectedJobTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ minWidth: 0 }),
);

export const ApplicantsHeader = styled(Stack)(({ theme }) => theme.unstable_sx({ mb: 2 }));

export const CountChip = styled(Chip)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 750, bgcolor: 'brand.tint', color: 'primary.dark' }),
);

export const CountChipIcon = styled(PeopleAltOutlinedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 16 }),
);

export const ApplicantCard = styled(Card)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 3, overflow: 'visible' }),
);

export const ApplicantCardContent = styled(CardContent)(({ theme }) => theme.unstable_sx({ p: 3 }));

export const ApplicantTopGrid = styled(Grid)(({ theme }) => theme.unstable_sx({ mb: 2 }));

export const ApplicantAvatar = styled(Avatar)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'primary.light',
    color: 'primary.contrastText',
    width: 48,
    height: 48,
    fontWeight: 700,
  }),
);

export const ApplicantNameLink = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    display: 'block',
    color: 'text.primary',
    textDecoration: 'none',
    '&:hover': {
      color: 'primary.main',
      textDecoration: 'underline',
    },
  }),
) as typeof Typography;

export const ApplicantStatusCell = styled(Grid)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    justifyContent: { xs: 'flex-start', sm: 'flex-end' },
    alignItems: 'center',
  }),
);

export const BoldChip = styled(Chip)(({ theme }) => theme.unstable_sx({ fontWeight: 750 }));

export const BioBox = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    mt: 1.5,
    p: 2,
    bgcolor: 'background.default',
    borderRadius: 2.5,
  }),
);

export const SectionCaption = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ mb: 0.5, textTransform: 'uppercase' }),
);

export const CoverLetterBox = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    mt: 1.5,
    p: 2,
    bgcolor: 'brand.tint',
    borderRadius: 2.5,
    borderLeft: '3px solid',
    borderColor: 'primary.main',
  }),
);

export const ItalicText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontStyle: 'italic' }),
);

export const MetaRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({ mt: 1.5, display: 'flex', gap: 2.5, flexWrap: 'wrap' }),
);

export const ApplicantDivider = styled(Divider)(({ theme }) => theme.unstable_sx({ my: 2.5 }));

export const StatusStack = styled(Stack)(({ theme }) => theme.unstable_sx({ minWidth: 240 }));

export const StatusSelect = styled(Select)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 2, fontSize: '0.85rem' }),
) as unknown as typeof Select;

export const MessageButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 999, whiteSpace: 'nowrap' }),
);

export const PlaceholderPaper = styled(Paper)(({ theme }) =>
  theme.unstable_sx({ p: 6, textAlign: 'center', borderRadius: 4 }),
);

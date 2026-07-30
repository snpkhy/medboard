import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import { Stack, Typography } from '@mui/material';

import type { User } from '../../lib/api/users';

import { getProfileCompleteness } from './profile-completeness';
import {
  CompletenessBar,
  CompletenessBlock,
  CompletenessCaption,
  CompletenessHeader,
  Email,
  FullName,
  IdentityAvatar,
  IdentityBody,
  ItemsLeftHint,
  MetaIconWrap,
  MetaRow,
  RoleChip,
  Root,
} from './styled';

function getInitials(user: User): string {
  const first = user.firstName?.trim();
  const last = user.lastName?.trim();
  if (first && last) {
    return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
  }
  if (first) {
    return first.slice(0, 2).toUpperCase();
  }
  if (user.email) {
    return user.email.slice(0, 2).toUpperCase();
  }
  return 'U';
}

export function ProfileHeaderCard({ user }: { user: User }) {
  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || 'My profile';
  const isDoctor = user.role === 'DOCTOR';
  const specialization = isDoctor ? user.doctorProfile?.specialization : undefined;
  const location = isDoctor
    ? [user.doctorProfile?.city, user.doctorProfile?.country].filter(Boolean).join(', ')
    : '';
  const { filled, total, percent } = getProfileCompleteness(user);

  return (
    <Root variant="outlined">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={{ xs: 2, sm: 3 }}
        alignItems={{ sm: 'center' }}
      >
        <IdentityAvatar>{getInitials(user)}</IdentityAvatar>

        <IdentityBody>
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
            <FullName variant="h5" fontWeight={800}>
              {fullName}
            </FullName>
            <RoleChip label={isDoctor ? 'Doctor' : 'Employer'} size="small" />
          </Stack>

          {user.email && (
            <Email variant="body2" color="text.secondary" noWrap>
              {user.email}
            </Email>
          )}

          {(specialization || location) && (
            <MetaRow>
              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                {specialization && (
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <MetaIconWrap>
                      <WorkOutlineOutlinedIcon />
                    </MetaIconWrap>
                    <Typography variant="body2" color="text.secondary" fontWeight={650}>
                      {specialization}
                    </Typography>
                  </Stack>
                )}
                {location && (
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <MetaIconWrap>
                      <LocationOnOutlinedIcon />
                    </MetaIconWrap>
                    <Typography variant="body2" color="text.secondary" fontWeight={650}>
                      {location}
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </MetaRow>
          )}
        </IdentityBody>
      </Stack>

      <CompletenessBlock>
        <CompletenessHeader direction="row" alignItems="center" justifyContent="space-between">
          <CompletenessCaption>Profile completeness</CompletenessCaption>
          <Typography variant="body2" fontWeight={750} color="primary.dark">
            {percent}%
          </Typography>
        </CompletenessHeader>
        <CompletenessBar
          variant="determinate"
          value={percent}
          aria-label={`Profile ${percent}% complete`}
        />
        {filled < total && (
          <ItemsLeftHint variant="caption" color="text.secondary">
            {total - filled} {total - filled === 1 ? 'item' : 'items'} left to complete your
            profile.
          </ItemsLeftHint>
        )}
      </CompletenessBlock>
    </Root>
  );
}

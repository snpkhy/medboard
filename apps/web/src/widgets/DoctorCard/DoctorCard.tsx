'use client';

import { type DoctorSummary } from '@medboard/shared-types';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import { Stack } from '@mui/material';
import Link from 'next/link';


import { useI18n } from '../../i18n/I18nProvider';
import { getSpecializationLabel } from '../../lib/specializations';

import {
  ActionArea,
  BioPreview,
  CardBody,
  CardRoot,
  ContentColumn,
  DoctorAvatar,
  DoctorName,
  MetaChip,
  MetaRow,
  RelocationChip,
  RemoteChip,
  Specialization,
} from './styled';

interface Props {
  doctor: DoctorSummary;
}

export function DoctorCard({ doctor }: Props) {
  const { t } = useI18n();

  const initials = `${doctor.firstName.charAt(0)}${doctor.lastName.charAt(0)}`.toUpperCase();
  const fullName = `${doctor.firstName} ${doctor.lastName}`;
  const location = [doctor.city, doctor.country].filter(Boolean).join(', ');

  return (
    <CardRoot variant="outlined">
      <ActionArea component={Link} href={`/doctors/${doctor.userId}`}>
        <CardBody>
          <Stack direction="row" spacing={2} alignItems="flex-start">
            <DoctorAvatar>{initials}</DoctorAvatar>
            <ContentColumn>
              <DoctorName variant="h6">{fullName}</DoctorName>
              <Specialization variant="body2">
                {getSpecializationLabel(doctor.specialization, t) || t('common.doctor')}
              </Specialization>
            </ContentColumn>
          </Stack>

          <MetaRow direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {location && (
              <MetaChip
                icon={<LocationOnOutlinedIcon />}
                label={location}
                size="small"
                variant="outlined"
              />
            )}
            <MetaChip
              icon={<WorkOutlineOutlinedIcon />}
              label={t('doctors.yearsMin', { count: doctor.yearsOfExp })}
              size="small"
              variant="outlined"
            />
            {doctor.openToRemote && (
              <RemoteChip
                icon={<HomeWorkOutlinedIcon />}
                label={t('doctors.remoteReady')}
                size="small"
              />
            )}
            {doctor.openToRelocation && (
              <RelocationChip
                icon={<SwapHorizIcon />}
                label={t('doctors.openToRelocation')}
                size="small"
              />
            )}
          </MetaRow>

          {doctor.bio && <BioPreview>{doctor.bio}</BioPreview>}
        </CardBody>
      </ActionArea>
    </CardRoot>
  );
}

'use client';

import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import {
  Box,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  type DoctorsPage,
  SPECIALIZATION_CATEGORIES,
  type SpecializationCategoryId,
} from '@medboard/shared-types';

import { useI18n } from '../../i18n/I18nProvider';
import { fetchDoctors } from '../../lib/api/users';
import {
  getSpecializationCategory,
  getSpecializationCategoryLabel,
  getSpecializationLabel,
  getSpecializationsByCategory,
  SPECIALIZATIONS,
  sortSpecialties,
} from '../../lib/specializations';
import { TogglePill } from '../../ui-kit/TogglePillGroup';
import { DoctorCard } from '../../widgets/DoctorCard';
import { RoleGuard } from '../../widgets/RoleGuard';

interface Props {
  data: DoctorsPage | null;
  page: number;
  pageSize: number;
}

export function DoctorsView({ data: initialData, page, pageSize }: Props) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [data, setData] = useState<DoctorsPage | null>(initialData);
  const initialSpec = searchParams.get('specialization') ?? '';
  const [specialization, setSpecialization] = useState(initialSpec);
  const [category, setCategory] = useState<string>(() => {
    return getSpecializationCategory(initialSpec) || 'all';
  });
  const [city, setCity] = useState(searchParams.get('city') ?? '');
  const [minExp, setMinExp] = useState(searchParams.get('minExperience') ?? '');
  const [remoteOnly, setRemoteOnly] = useState(searchParams.get('openToRemote') === 'true');

  const availableSpecializations = useMemo(() => {
    const list =
      category === 'all'
        ? SPECIALIZATIONS
        : getSpecializationsByCategory(category as SpecializationCategoryId);
    return sortSpecialties(list, locale, t);
  }, [category, locale, t]);

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  useEffect(() => {
    if (initialData === null) {
      const minExpRaw = parseInt(searchParams.get('minExperience') ?? '', 10);
      fetchDoctors({
        specialization: searchParams.get('specialization') || undefined,
        city: searchParams.get('city') || undefined,
        minExperience: Number.isFinite(minExpRaw) && minExpRaw > 0 ? minExpRaw : undefined,
        openToRemote: searchParams.get('openToRemote') === 'true' ? true : undefined,
        openToRelocation: searchParams.get('openToRelocation') === 'true' ? true : undefined,
        limit: pageSize,
        offset: (page - 1) * pageSize,
      }).then((res) => {
        if (res) setData(res);
      });
    }
  }, [initialData, searchParams, page, pageSize]);

  const totalPages = data ? Math.ceil(data.total / pageSize) : 0;

  const applyFilters = useCallback(() => {
    const params = new URLSearchParams();
    if (specialization) params.set('specialization', specialization);
    if (city.trim()) params.set('city', city.trim());
    if (minExp) params.set('minExperience', minExp);
    if (remoteOnly) params.set('openToRemote', 'true');
    params.set('page', '1');
    router.push(`/doctors?${params.toString()}`);
  }, [specialization, city, minExp, remoteOnly, router]);

  const handlePageChange = (_: unknown, newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(newPage));
    router.push(`/doctors?${params.toString()}`);
  };

  return (
    <RoleGuard allowedRole="EMPLOYER">
      <Container maxWidth="lg" sx={{ py: { xs: 3, sm: 5 } }}>
        <Stack spacing={1} sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight={800} letterSpacing="-0.02em">
            {t('doctors.candidates')}
          </Typography>
          <Typography variant="body1" color="text.secondary" fontWeight={500}>
            {t('doctors.candidatesSubtitle')}
          </Typography>
        </Stack>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ mb: 4 }}
          alignItems={{ sm: 'flex-end' }}
        >
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>{t('specializationCategories.categoryLabel')}</InputLabel>
            <Select
              value={category}
              label={t('specializationCategories.categoryLabel')}
              onChange={(e) => {
                const nextCat = e.target.value;
                setCategory(nextCat);
                if (specialization && nextCat !== 'all') {
                  const catSpecs = getSpecializationsByCategory(
                    nextCat as SpecializationCategoryId,
                  );
                  if (!(catSpecs as readonly string[]).includes(specialization)) {
                    setSpecialization('');
                    const params = new URLSearchParams();
                    if (city.trim()) params.set('city', city.trim());
                    if (minExp) params.set('minExperience', minExp);
                    if (remoteOnly) params.set('openToRemote', 'true');
                    params.set('page', '1');
                    router.push(`/doctors?${params.toString()}`);
                  }
                }
              }}
            >
              <MenuItem value="all">{t('specializationCategories.all')}</MenuItem>
              {SPECIALIZATION_CATEGORIES.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {getSpecializationCategoryLabel(cat.id, t)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>{t('doctors.specialization')}</InputLabel>
            <Select
              value={specialization}
              label={t('doctors.specialization')}
              onChange={(e) => {
                const nextSpec = e.target.value;
                setSpecialization(nextSpec);
                if (nextSpec && category === 'all') {
                  const detected = getSpecializationCategory(nextSpec);
                  if (detected) setCategory(detected);
                }
                const params = new URLSearchParams();
                if (nextSpec) params.set('specialization', nextSpec);
                if (city.trim()) params.set('city', city.trim());
                if (minExp) params.set('minExperience', minExp);
                if (remoteOnly) params.set('openToRemote', 'true');
                params.set('page', '1');
                router.push(`/doctors?${params.toString()}`);
              }}
            >
              <MenuItem value="">{t('doctors.allSpecializations')}</MenuItem>
              {availableSpecializations.map((s) => (
                <MenuItem key={s} value={s}>
                  {getSpecializationLabel(s, t)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            size="small"
            label={t('doctors.city')}
            placeholder={t('doctors.cityPlaceholder')}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onBlur={applyFilters}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
            sx={{ minWidth: 160 }}
          />

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t('doctors.experience')}</InputLabel>
            <Select
              value={minExp}
              label={t('doctors.experience')}
              onChange={(e) => {
                setMinExp(e.target.value);
                setTimeout(applyFilters, 0);
              }}
            >
              <MenuItem value="">{t('doctors.anyExperience')}</MenuItem>
              <MenuItem value="1">1+</MenuItem>
              <MenuItem value="3">3+</MenuItem>
              <MenuItem value="5">5+</MenuItem>
              <MenuItem value="10">10+</MenuItem>
            </Select>
          </FormControl>

          <TogglePill
            label={t('doctors.remoteReady')}
            icon={<HomeWorkOutlinedIcon />}
            checked={remoteOnly}
            onChange={(next) => {
              setRemoteOnly(next);
              setTimeout(applyFilters, 0);
            }}
          />
        </Stack>

        {!data || data.items.length === 0 ? (
          <Stack alignItems="center" spacing={2} sx={{ py: 8 }}>
            <PersonSearchIcon sx={{ fontSize: 64, color: 'text.disabled' }} />
            <Typography variant="h6" color="text.secondary" fontWeight={700}>
              {t('doctors.noCandidates')}
            </Typography>
            <Typography color="text.secondary">{t('doctors.noCandidatesHint')}</Typography>
          </Stack>
        ) : (
          <>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  md: 'repeat(3, 1fr)',
                },
                gap: 2.5,
              }}
            >
              {data.items.map((doctor) => (
                <DoctorCard key={doctor.userId} doctor={doctor} />
              ))}
            </Box>

            {totalPages > 1 && (
              <Stack alignItems="center" sx={{ mt: 4 }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={handlePageChange}
                  color="primary"
                  size="large"
                />
              </Stack>
            )}
          </>
        )}
      </Container>
    </RoleGuard>
  );
}

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { SPECIALIZATIONS } from '@medboard/shared-types';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import FlightTakeoffOutlinedIcon from '@mui/icons-material/FlightTakeoffOutlined';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import TravelExploreOutlinedIcon from '@mui/icons-material/TravelExploreOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import {
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';


import {
  EMPLOYMENT_TYPE_OPTIONS,
  SHIFT_OPTIONS,
  employmentTypeKey,
  shiftKey,
} from '../../application/jobs/job-filter-options';
import { useProfileDraft } from '../../application/profile/ProfileDraftProvider';
import { useI18n } from '../../i18n/I18nProvider';
import { updateDoctorProfile, type User } from '../../lib/api/users';
import { getErrorMessage } from '../../lib/errors';
import { DynamicListInput } from '../../ui-kit/DynamicListInput';
import { LocationAutocomplete } from '../../ui-kit/LocationAutocomplete';
import { TogglePill, TogglePillGroup, TogglePillRow } from '../../ui-kit/TogglePillGroup';
import { CategorizedSpecializationSelect } from '../CategorizedSpecializationSelect';

import {
  FieldGroup,
  FieldLabel,
  FormAlert,
  InlineHint,
  SaveBarActions,
  SaveBarText,
  SectionCard,
  SectionHeader,
  SectionHeading,
  SectionHint,
  SectionStack,
  StickySaveBar,
  SubmitButton,
} from './styled';

const CURRENCIES = ['UAH', 'USD', 'EUR', 'PLN', 'GBP'] as const;
const SALARY_PERIODS = ['MONTH', 'HOUR', 'WEEK', 'YEAR'] as const;

/** Empty numeric inputs arrive as '' or NaN; both mean "not stated". */
const optionalPositiveInt = z
  .union([z.number(), z.nan(), z.literal('')])
  .transform((value) => (typeof value === 'number' && Number.isFinite(value) ? value : null))
  .nullable();

const doctorSchema = z
  .object({
    specialization: z.string().min(1, 'Specialization is required'),
    yearsOfExp: z
      .number()
      .int('Enter a whole number')
      .min(0, 'Years of experience must be at least 0')
      .max(80, 'Please enter a realistic number'),
    licenseNumber: z.string().optional(),
    city: z.string().optional(),
    country: z.string().optional(),
    bio: z.string().optional(),
    employmentPreferences: z.array(z.string()),
    shiftPreferences: z.array(z.string()),
    openToRemote: z.boolean(),
    openToRelocation: z.boolean(),
    desiredSalaryMin: optionalPositiveInt,
    desiredSalaryMax: optionalPositiveInt,
    desiredSalaryCurrency: z.string(),
    desiredSalaryPeriod: z.string(),
    availableFrom: z.string().optional(),
    languages: z.array(z.string()),
  })
  // Catching this here rather than server-side keeps the message inline and localized.
  .refine(
    (data) =>
      data.desiredSalaryMin == null ||
      data.desiredSalaryMax == null ||
      data.desiredSalaryMax >= data.desiredSalaryMin,
    { path: ['desiredSalaryMax'], message: 'salaryRangeInvalid' },
  );

type DoctorFormData = z.input<typeof doctorSchema>;
type DoctorFormOutput = z.output<typeof doctorSchema>;

/** `YYYY-MM-DD` for `<input type="date">`, which rejects a full ISO timestamp. */
const toDateInput = (iso?: string | null) => (iso ? iso.slice(0, 10) : '');

export function DoctorProfileForm({ user }: { user: User }) {
  const { t } = useI18n();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const profile = user.doctorProfile;
  const storedSpecialization = profile?.specialization || '';
  // Escape hatch: keep a stored value that predates (or falls outside) the
  // canonical dictionary selectable, so existing data doesn't break.
  const specializationOptions =
    storedSpecialization && !(SPECIALIZATIONS as readonly string[]).includes(storedSpecialization)
      ? [storedSpecialization, ...SPECIALIZATIONS]
      : [...SPECIALIZATIONS];

  const defaultValues: DoctorFormData = {
    specialization: storedSpecialization,
    yearsOfExp: Number(profile?.yearsOfExp || 0),
    licenseNumber: profile?.licenseNumber || '',
    city: profile?.city || '',
    country: profile?.country || '',
    bio: profile?.bio || '',
    employmentPreferences: profile?.employmentPreferences ?? [],
    shiftPreferences: profile?.shiftPreferences ?? [],
    openToRemote: profile?.openToRemote ?? false,
    openToRelocation: profile?.openToRelocation ?? false,
    desiredSalaryMin: profile?.desiredSalaryMin ?? null,
    desiredSalaryMax: profile?.desiredSalaryMax ?? null,
    desiredSalaryCurrency: profile?.desiredSalaryCurrency || 'UAH',
    desiredSalaryPeriod: profile?.desiredSalaryPeriod || 'MONTH',
    availableFrom: toDateInput(profile?.availableFrom),
    languages: profile?.languages ?? [],
  };

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<DoctorFormData, unknown, DoctorFormOutput>({
    resolver: zodResolver(doctorSchema),
    defaultValues,
  });

  const onSubmit = async (data: DoctorFormOutput) => {
    setError(null);
    setSuccess(false);

    try {
      await updateDoctorProfile({
        ...data,
        licenseNumber: data.licenseNumber || undefined,
        employmentPreferences: data.employmentPreferences as never,
        shiftPreferences: data.shiftPreferences as never,
        desiredSalaryPeriod: (data.desiredSalaryPeriod || null) as never,
        desiredSalaryCurrency: data.desiredSalaryCurrency || null,
        // The server stores a date; '' would fail to parse.
        availableFrom: data.availableFrom ? data.availableFrom : null,
      });
      // Re-baseline so the sticky bar disappears and a second save is a no-op.
      reset(data as DoctorFormData);
      setSuccess(true);
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err, t('profile.updateFailed')));
    }
  };

  // Feeds the completeness meter in the header card so it tracks edits live.
  const watched = useWatch({ control });
  const draftCtx = useProfileDraft();
  const setDraft = draftCtx?.setDraft;
  useEffect(() => {
    setDraft?.(watched as never);
  }, [watched, setDraft]);

  const salaryMaxError = errors.desiredSalaryMax?.message;

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      {error && <FormAlert severity="error">{error}</FormAlert>}
      {success && <FormAlert severity="success">{t('profile.profileUpdated')}</FormAlert>}

      <SectionStack>
        <SectionCard variant="outlined">
          <SectionHeader>
            <SectionHeading component="h2">
              <WorkspacePremiumOutlinedIcon />
              {t('profile.sectionProfessional')}
            </SectionHeading>
            <SectionHint>{t('profile.sectionProfessionalHint')}</SectionHint>
          </SectionHeader>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Controller
                name="specialization"
                control={control}
                render={({ field }) => (
                  <CategorizedSpecializationSelect
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    required
                    error={!!errors.specialization}
                    helperText={errors.specialization?.message}
                    customOptions={specializationOptions}
                    specializationLabel={`${t('profile.specialization')} *`}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('profile.yearsOfExperience')}
                type="number"
                inputProps={{ min: 0, max: 80 }}
                {...register('yearsOfExp', { valueAsNumber: true })}
                onKeyDown={(e) => {
                  if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                    e.preventDefault();
                  }
                }}
                error={!!errors.yearsOfExp}
                helperText={errors.yearsOfExp?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('profile.licenseNumber')}
                {...register('licenseNumber')}
                error={!!errors.licenseNumber}
                helperText={errors.licenseNumber?.message}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <SectionCard variant="outlined">
          <SectionHeader>
            <SectionHeading component="h2">
              <TravelExploreOutlinedIcon />
              {t('profile.sectionPreferences')}
            </SectionHeading>
            <SectionHint>{t('profile.sectionPreferencesHint')}</SectionHint>
          </SectionHeader>

          <FieldGroup>
            <FieldLabel component="h3">{t('profile.employmentPreferences')}</FieldLabel>
            <Controller
              name="employmentPreferences"
              control={control}
              render={({ field }) => (
                <TogglePillGroup
                  ariaLabel={t('profile.employmentPreferences')}
                  options={EMPLOYMENT_TYPE_OPTIONS.map((option) => ({
                    value: option,
                    label: t(employmentTypeKey(option)),
                  }))}
                  selected={field.value as string[]}
                  onChange={field.onChange}
                />
              )}
            />
          </FieldGroup>

          <FieldGroup>
            <FieldLabel component="h3">{t('profile.shiftPreferences')}</FieldLabel>
            <Controller
              name="shiftPreferences"
              control={control}
              render={({ field }) => (
                <TogglePillGroup
                  ariaLabel={t('profile.shiftPreferences')}
                  options={SHIFT_OPTIONS.map((option) => ({
                    value: option,
                    label: t(shiftKey(option)),
                  }))}
                  selected={field.value as string[]}
                  onChange={field.onChange}
                />
              )}
            />
          </FieldGroup>

          <FieldGroup>
            <FieldLabel component="h3">{t('profile.availability')}</FieldLabel>
            {/* A flex row, not two inline elements: the pills must sit side by
                side and wrap as a unit, with a real gap between them. */}
            <TogglePillRow>
              <Controller
                name="openToRemote"
                control={control}
                render={({ field }) => (
                  <TogglePill
                    label={t('profile.openToRemote')}
                    icon={<HomeWorkOutlinedIcon />}
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <Controller
                name="openToRelocation"
                control={control}
                render={({ field }) => (
                  <TogglePill
                    label={t('profile.openToRelocation')}
                    icon={<FlightTakeoffOutlinedIcon />}
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </TogglePillRow>
          </FieldGroup>

          <FieldGroup>
            <FieldLabel component="h3">{t('profile.desiredSalary')}</FieldLabel>
            <Grid container spacing={2}>
              <Grid item xs={6} sm={3}>
                <TextField
                  fullWidth
                  label={t('profile.salaryFrom')}
                  type="number"
                  inputProps={{ min: 0 }}
                  {...register('desiredSalaryMin', { valueAsNumber: true })}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField
                  fullWidth
                  label={t('profile.salaryTo')}
                  type="number"
                  inputProps={{ min: 0 }}
                  {...register('desiredSalaryMax', { valueAsNumber: true })}
                  error={!!salaryMaxError}
                  helperText={salaryMaxError ? t('profile.salaryRangeInvalid') : undefined}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Controller
                  name="desiredSalaryCurrency"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth>
                      <InputLabel id="currency-label">{t('profile.salaryCurrency')}</InputLabel>
                      <Select
                        {...field}
                        labelId="currency-label"
                        label={t('profile.salaryCurrency')}
                      >
                        {CURRENCIES.map((c) => (
                          <MenuItem key={c} value={c}>
                            {c}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Controller
                  name="desiredSalaryPeriod"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth>
                      <InputLabel id="period-label">{t('profile.salaryPeriod')}</InputLabel>
                      <Select {...field} labelId="period-label" label={t('profile.salaryPeriod')}>
                        {SALARY_PERIODS.map((p) => (
                          <MenuItem key={p} value={p}>
                            {t(`profile.per${p.charAt(0)}${p.slice(1).toLowerCase()}`)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
            </Grid>
          </FieldGroup>

          <FieldGroup>
            <FieldLabel component="h3">{t('profile.availableFrom')}</FieldLabel>
            <TextField
              type="date"
              {...register('availableFrom')}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EventAvailableOutlinedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              inputProps={{ 'aria-label': t('profile.availableFrom') }}
            />
            <InlineHint sx={{ mt: 1 }}>{t('profile.availableFromHint')}</InlineHint>
          </FieldGroup>
        </SectionCard>

        <SectionCard variant="outlined">
          <SectionHeader>
            <SectionHeading component="h2">
              <PlaceOutlinedIcon />
              {t('profile.sectionLocation')}
            </SectionHeading>
            <SectionHint>{t('profile.sectionLocationHint')}</SectionHint>
          </SectionHeader>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="city"
                  control={control}
                  render={({ field }) => (
                    <LocationAutocomplete
                      type="city"
                      label={t('profile.city')}
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      error={!!errors.city}
                      helperText={errors.city?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="country"
                  control={control}
                  render={({ field }) => (
                    <LocationAutocomplete
                      type="country"
                      label={t('profile.country')}
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      error={!!errors.country}
                      helperText={errors.country?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>
        </SectionCard>

        <SectionCard variant="outlined">
          <SectionHeader>
            <SectionHeading component="h2">
              <PersonOutlineRoundedIcon />
              {t('profile.sectionAbout')}
            </SectionHeading>
            <SectionHint>{t('profile.sectionAboutHint')}</SectionHint>
          </SectionHeader>

          <TextField
            fullWidth
            multiline
            rows={4}
            label={t('profile.bio')}
            placeholder={t('profile.bioPlaceholder')}
            {...register('bio')}
          />

          <Controller
            name="languages"
            control={control}
            render={({ field }) => (
              <DynamicListInput
                title={t('profile.languages')}
                placeholder={t('profile.languagesPlaceholder')}
                items={field.value as string[]}
                onChange={field.onChange}
              />
            )}
          />
        </SectionCard>
      </SectionStack>

      {/* Always rendered so Save is never out of reach in a five-section form;
          the "unsaved changes" hint and Discard only appear once it is dirty. */}
      {/* Only while there is something to save — a permanently docked bar
          covers content for anyone who is just reading their profile. */}
      {isDirty && (
        <StickySaveBar>
          <SaveBarText>{t('profile.unsavedChanges')}</SaveBarText>
          <SaveBarActions>
            <SubmitButton
              type="button"
              variant="text"
              disabled={isSubmitting}
              onClick={() => reset(defaultValues)}
            >
              {t('profile.discardChanges')}
            </SubmitButton>
            <SubmitButton type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? t('profile.saving') : t('profile.saveProfile')}
            </SubmitButton>
          </SaveBarActions>
        </StickySaveBar>
      )}
    </form>
  );
}

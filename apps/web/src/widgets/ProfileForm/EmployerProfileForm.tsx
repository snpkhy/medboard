'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { Grid, TextField } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { useProfileDraft } from '../../application/profile/ProfileDraftProvider';
import { useI18n } from '../../i18n/I18nProvider';
import { updateEmployerProfile, type User } from '../../lib/api/users';
import { getErrorMessage } from '../../lib/errors';
import { LocationAutocomplete } from '../../ui-kit/LocationAutocomplete';

import {
  FormAlert,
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

const employerSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  description: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
});

type EmployerFormData = z.infer<typeof employerSchema>;

export function EmployerProfileForm({ user }: { user: User }) {
  const { t } = useI18n();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const defaultValues: EmployerFormData = {
    companyName: user.employerProfile?.companyName || '',
    website: user.employerProfile?.website || '',
    description: user.employerProfile?.description || '',
    city: user.employerProfile?.city || '',
    country: user.employerProfile?.country || '',
  };

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<EmployerFormData>({
    resolver: zodResolver(employerSchema),
    defaultValues,
  });

  const onSubmit = async (data: EmployerFormData) => {
    setError(null);
    setSuccess(false);

    try {
      await updateEmployerProfile(data);
      // Re-baseline so the "unsaved changes" hint clears after a successful save.
      reset(data);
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

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      {error && <FormAlert severity="error">{error}</FormAlert>}
      {success && <FormAlert severity="success">{t('profile.profileUpdated')}</FormAlert>}

      <SectionStack>
        <SectionCard variant="outlined">
          <SectionHeader>
            <SectionHeading component="h2">
              <ApartmentOutlinedIcon />
              {t('profile.sectionCompany')}
            </SectionHeading>
            <SectionHint>{t('profile.sectionCompanyHint')}</SectionHint>
          </SectionHeader>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('profile.companyName')}
                required
                {...register('companyName')}
                error={!!errors.companyName}
                helperText={errors.companyName?.message}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('profile.website')}
                placeholder={t('profile.websitePlaceholder')}
                {...register('website')}
                error={!!errors.website}
                helperText={errors.website?.message}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <SectionCard variant="outlined">
          <SectionHeader>
            <SectionHeading component="h2">
              <PlaceOutlinedIcon />
              {t('profile.sectionLocation')}
            </SectionHeading>
            <SectionHint>{t('profile.employerLocationHint')}</SectionHint>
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
              <InfoOutlinedIcon />
              {t('profile.sectionAbout')}
            </SectionHeading>
            <SectionHint>{t('profile.employerAboutHint')}</SectionHint>
          </SectionHeader>

          <TextField
            fullWidth
            multiline
            rows={5}
            label={t('profile.description')}
            placeholder={t('profile.descriptionPlaceholder')}
            {...register('description')}
            error={!!errors.description}
            helperText={errors.description?.message}
          />
        </SectionCard>
      </SectionStack>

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

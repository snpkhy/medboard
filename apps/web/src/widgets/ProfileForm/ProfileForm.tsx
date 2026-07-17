'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { SPECIALIZATIONS } from '@medboard/shared-types';

import { updateDoctorProfile, updateEmployerProfile, type User } from '../../lib/api/users';
import { getErrorMessage } from '../../lib/errors';

import { FormAlert, FormCard, FormRoot, SectionLabel, SubmitButton, SubmitRow } from './styled';

const doctorSchema = z.object({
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
});

const employerSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  description: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
});

type DoctorFormData = z.infer<typeof doctorSchema>;
type EmployerFormData = z.infer<typeof employerSchema>;

function DoctorProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const storedSpecialization = user.doctorProfile?.specialization || '';
  // Escape hatch: keep a stored value that predates (or falls outside) the
  // canonical dictionary selectable, so existing data doesn't break.
  const specializationOptions =
    storedSpecialization && !(SPECIALIZATIONS as readonly string[]).includes(storedSpecialization)
      ? [storedSpecialization, ...SPECIALIZATIONS]
      : [...SPECIALIZATIONS];

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DoctorFormData>({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      specialization: storedSpecialization,
      yearsOfExp: Number(user.doctorProfile?.yearsOfExp || 0),
      licenseNumber: user.doctorProfile?.licenseNumber || '',
      city: user.doctorProfile?.city || '',
      country: user.doctorProfile?.country || '',
      bio: user.doctorProfile?.bio || '',
    },
  });

  const onSubmit = async (data: DoctorFormData) => {
    setError(null);
    setSuccess(false);

    try {
      await updateDoctorProfile(data);
      setSuccess(true);
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update profile. Please try again.'));
    }
  };

  return (
    <FormCard variant="outlined">
      <Typography variant="h6" fontWeight={750} gutterBottom>
        Doctor profile
      </Typography>

      {error && (
        <FormAlert severity="error">{error}</FormAlert>
      )}

      {success && (
        <FormAlert severity="success">Profile updated successfully!</FormAlert>
      )}

      <FormRoot component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={4}>
          <Box>
            <SectionLabel>Professional</SectionLabel>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Controller
                  name="specialization"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth required error={!!errors.specialization}>
                      <InputLabel id="specialization-label">Specialization</InputLabel>
                      <Select
                        {...field}
                        labelId="specialization-label"
                        label="Specialization *"
                      >
                        {specializationOptions.map((s) => (
                          <MenuItem key={s} value={s}>
                            {s}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.specialization && (
                        <FormHelperText>{errors.specialization.message}</FormHelperText>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Years of experience"
                  type="number"
                  {...register('yearsOfExp', { valueAsNumber: true })}
                  error={!!errors.yearsOfExp}
                  helperText={errors.yearsOfExp?.message}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="License number"
                  {...register('licenseNumber')}
                  error={!!errors.licenseNumber}
                  helperText={errors.licenseNumber?.message}
                />
              </Grid>
            </Grid>
          </Box>

          <Box>
            <SectionLabel>Location</SectionLabel>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="City"
                  {...register('city')}
                  error={!!errors.city}
                  helperText={errors.city?.message}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Country"
                  {...register('country')}
                  error={!!errors.country}
                  helperText={errors.country?.message}
                />
              </Grid>
            </Grid>
          </Box>

          <Box>
            <SectionLabel>About</SectionLabel>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Bio"
              placeholder="A few sentences about your background and what you're looking for."
              {...register('bio')}
              error={!!errors.bio}
              helperText={errors.bio?.message}
            />
          </Box>
        </Stack>

        <SubmitRow>
          <SubmitButton type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save profile'}
          </SubmitButton>
        </SubmitRow>
      </FormRoot>
    </FormCard>
  );
}

function EmployerProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmployerFormData>({
    resolver: zodResolver(employerSchema),
    defaultValues: {
      companyName: user.employerProfile?.companyName || '',
      website: user.employerProfile?.website || '',
      description: user.employerProfile?.description || '',
      city: user.employerProfile?.city || '',
      country: user.employerProfile?.country || '',
    },
  });

  const onSubmit = async (data: EmployerFormData) => {
    setError(null);
    setSuccess(false);

    try {
      await updateEmployerProfile(data);
      setSuccess(true);
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update profile. Please try again.'));
    }
  };

  return (
    <FormCard variant="outlined">
      <Typography variant="h6" fontWeight={750} gutterBottom>
        Employer profile
      </Typography>

      {error && (
        <FormAlert severity="error">{error}</FormAlert>
      )}

      {success && (
        <FormAlert severity="success">Profile updated successfully!</FormAlert>
      )}

      <FormRoot component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={4}>
          <Box>
            <SectionLabel>Company</SectionLabel>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Company name"
                  required
                  {...register('companyName')}
                  error={!!errors.companyName}
                  helperText={errors.companyName?.message}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Website"
                  placeholder="https://example.com"
                  {...register('website')}
                  error={!!errors.website}
                  helperText={errors.website?.message}
                />
              </Grid>
            </Grid>
          </Box>

          <Box>
            <SectionLabel>Location</SectionLabel>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="City"
                  {...register('city')}
                  error={!!errors.city}
                  helperText={errors.city?.message}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Country"
                  {...register('country')}
                  error={!!errors.country}
                  helperText={errors.country?.message}
                />
              </Grid>
            </Grid>
          </Box>

          <Box>
            <SectionLabel>About</SectionLabel>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Description"
              placeholder="What your organization does and what it's like to work there."
              {...register('description')}
              error={!!errors.description}
              helperText={errors.description?.message}
            />
          </Box>
        </Stack>

        <SubmitRow>
          <SubmitButton type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save profile'}
          </SubmitButton>
        </SubmitRow>
      </FormRoot>
    </FormCard>
  );
}

export default function ProfileForm({ user }: { user: User }) {
  if (user.role === 'DOCTOR') {
    return <DoctorProfileForm user={user} />;
  }

  return <EmployerProfileForm user={user} />;
}

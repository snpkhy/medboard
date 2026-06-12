'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, TextField, Typography, Paper, Alert } from '@mui/material';
import { useRouter } from 'next/navigation';
import { updateDoctorProfile, updateEmployerProfile, type User } from '../../lib/api/users';
import { getErrorMessage } from '../../lib/errors';

const doctorSchema = z.object({
  specialization: z.string().min(1, 'Specialization is required'),
  yearsOfExp: z
    .number()
    .int('Enter a whole number')
    .min(0, 'Years of experience must be at least 0')
    .max(80, 'Please enter a realistic number'),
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

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DoctorFormData>({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      specialization: user.doctorProfile?.specialization || '',
      yearsOfExp: Number(user.doctorProfile?.yearsOfExp || 0),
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
      // Doctors continue to the job board after completing their profile.
      setTimeout(() => router.push('/jobs'), 800);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update profile. Please try again.'));
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: { xs: 3, md: 4 }, borderRadius: 4 }}>
        <Typography variant="h6" fontWeight={750} gutterBottom>
          Doctor profile
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Profile updated successfully!
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Specialization"
            {...register('specialization')}
            error={!!errors.specialization}
            helperText={errors.specialization?.message}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Years of Experience"
            type="number"
            {...register('yearsOfExp', { valueAsNumber: true })}
            error={!!errors.yearsOfExp}
            helperText={errors.yearsOfExp?.message}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="City"
            {...register('city')}
            error={!!errors.city}
            helperText={errors.city?.message}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Country"
            {...register('country')}
            error={!!errors.country}
            helperText={errors.country?.message}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Bio"
            {...register('bio')}
            error={!!errors.bio}
            helperText={errors.bio?.message}
            sx={{ mb: 2 }}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={isSubmitting}
            sx={{ mt: 2 }}
          >
            {isSubmitting ? 'Saving...' : 'Save profile'}
          </Button>
        </Box>
    </Paper>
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
      // Employers continue to their dashboard after completing their profile.
      setTimeout(() => router.push('/dashboard'), 800);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update profile. Please try again.'));
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: { xs: 3, md: 4 }, borderRadius: 4 }}>
        <Typography variant="h6" fontWeight={750} gutterBottom>
          Employer profile
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Profile updated successfully!
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Company Name"
            {...register('companyName')}
            error={!!errors.companyName}
            helperText={errors.companyName?.message}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Website"
            {...register('website')}
            error={!!errors.website}
            helperText={errors.website?.message}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Description"
            {...register('description')}
            error={!!errors.description}
            helperText={errors.description?.message}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="City"
            {...register('city')}
            error={!!errors.city}
            helperText={errors.city?.message}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Country"
            {...register('country')}
            error={!!errors.country}
            helperText={errors.country?.message}
            sx={{ mb: 2 }}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={isSubmitting}
            sx={{ mt: 2 }}
          >
            {isSubmitting ? 'Saving...' : 'Save profile'}
          </Button>
        </Box>
    </Paper>
  );
}

export default function ProfileForm({ user }: { user: User }) {
  if (user.role === 'DOCTOR') {
    return <DoctorProfileForm user={user} />;
  }

  return <EmployerProfileForm user={user} />;
}

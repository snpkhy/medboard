'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, TextField, Typography, Container, Paper, Alert } from '@mui/material';
import { useRouter } from 'next/navigation';
import { updateDoctorProfile, updateEmployerProfile, type User } from '../../lib/api/users';

const doctorSchema = z.object({
  specialization: z.string().min(1, 'Specialization is required'),
  experience: z.string().min(1, 'Experience is required'),
  location: z.string().min(1, 'Location is required'),
  bio: z.string().optional(),
});

const employerSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  companySize: z.string().min(1, 'Company size is required'),
  industry: z.string().min(1, 'Industry is required'),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  bio: z.string().optional(),
});

type DoctorFormData = z.infer<typeof doctorSchema>;
type EmployerFormData = z.infer<typeof employerSchema>;

export default function ProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (user.role === 'DOCTOR') {
    const {
      register,
      handleSubmit,
      formState: { errors, isSubmitting },
    } = useForm<DoctorFormData>({
      resolver: zodResolver(doctorSchema),
      defaultValues: {
        specialization: user.doctorProfile?.specialization || '',
        experience: user.doctorProfile?.experience || '',
        location: user.doctorProfile?.location || '',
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
        setError('Failed to update profile. Please try again.');
      }
    };

    return (
      <Container maxWidth="md">
        <Paper sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom>
            Doctor Profile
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
              label="Experience"
              {...register('experience')}
              error={!!errors.experience}
              helperText={errors.experience?.message}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Location"
              {...register('location')}
              error={!!errors.location}
              helperText={errors.location?.message}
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
              {isSubmitting ? 'Saving...' : 'Save Profile'}
            </Button>
          </Box>
        </Paper>
      </Container>
    );
  }

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmployerFormData>({
    resolver: zodResolver(employerSchema),
    defaultValues: {
      companyName: user.employerProfile?.companyName || '',
      companySize: user.employerProfile?.companySize || '',
      industry: user.employerProfile?.industry || '',
      website: user.employerProfile?.website || '',
      bio: user.employerProfile?.bio || '',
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
      setError('Failed to update profile. Please try again.');
    }
  };

  return (
    <Container maxWidth="md">
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Employer Profile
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
            label="Company Size"
            {...register('companySize')}
            error={!!errors.companySize}
            helperText={errors.companySize?.message}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Industry"
            {...register('industry')}
            error={!!errors.industry}
            helperText={errors.industry?.message}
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
            {isSubmitting ? 'Saving...' : 'Save Profile'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}

'use client';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Container,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  Stack,
  Divider,
  CircularProgress,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

import { RoleGuard } from '../../../components/auth/RoleGuard';
import { AppHeader } from '../../../components/layout/AppHeader';
import { DynamicListInput } from '../../../components/ui/DynamicListInput';
import { createJob, publishJob } from '../../../lib/api/jobs';
import { getErrorMessage } from '../../../lib/errors';

function NewJobPageContent() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [employmentType, setEmploymentType] = useState('FULL_TIME');
  const [shift, setShift] = useState('');
  const [experience, setExperience] = useState('');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [salaryPeriod, setSalaryPeriod] = useState('WEEK');
  const [currency, setCurrency] = useState('UAH');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Ukraine');
  const [remote, setRemote] = useState(false);
  const [urgent, setUrgent] = useState(false);

  const [requirements, setRequirements] = useState<string[]>([]);
  const [benefits, setBenefits] = useState<string[]>([]);

  const [createdJobId, setCreatedJobId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (action: 'draft' | 'publish') => {
    if (submitting) return;

    if (!title.trim() || !specialization.trim() || !description.trim()) {
      setError('Please fill in the required fields (Title, Specialization, Description).');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const min = salaryMin ? parseInt(salaryMin, 10) : undefined;
    const max = salaryMax ? parseInt(salaryMax, 10) : undefined;
    if ((min != null && min < 0) || (max != null && max < 0)) {
      setError('Salary values cannot be negative.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if ((min == null) !== (max == null)) {
      setError('Please provide both minimum and maximum salary, or leave both empty.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (min != null && max != null && min > max) {
      setError('Minimum salary cannot exceed maximum salary.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    setError(null);

    const input = {
      title,
      specialization,
      summary: summary || undefined,
      description,
      employmentType,
      shift: shift || undefined,
      experience: experience || undefined,
      salaryMin: min,
      salaryMax: max,
      salaryPeriod,
      currency,
      city: city || undefined,
      country: country || undefined,
      remote,
      urgent,
      requirements,
      benefits,
    };

    try {
      let jobId = createdJobId;
      if (!jobId) {
        jobId = await createJob(input);
        setCreatedJobId(jobId);
      }
      if (action === 'publish') {
        await publishJob(jobId);
      }
      router.push('/dashboard');
    } catch (err: unknown) {
      console.error(err);
      setError(getErrorMessage(err, 'Something went wrong while creating the job.'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setSubmitting(false);
    }
  };

  return (
    <>
      <AppHeader />
      <Container maxWidth="lg" sx={{ py: 5 }}>

        <Button
          onClick={() => router.push('/dashboard')}
          startIcon={<ArrowBackIcon />}
          sx={{ mb: 3, fontWeight: 700 }}
        >
          Back to dashboard
        </Button>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight={850} sx={{ letterSpacing: '-0.03em', mb: 1 }}>
            Create a job
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Fill out the form to post a new job on MedBoard.
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 3, fontWeight: 600 }}>
            {error}
          </Alert>
        )}

        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="h6" fontWeight={750} sx={{ mb: 3 }}>
              Basic information
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  label="Job title *"
                  placeholder="e.g. Cardiologist"
                  fullWidth
                  variant="outlined"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Specialization *"
                  placeholder="e.g. Cardiology"
                  fullWidth
                  variant="outlined"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Employment type</InputLabel>
                  <Select
                    value={employmentType}
                    label="Employment type"
                    onChange={(e) => setEmploymentType(e.target.value)}
                  >
                    <MenuItem value="FULL_TIME">Full-time</MenuItem>
                    <MenuItem value="PART_TIME">Part-time</MenuItem>
                    <MenuItem value="CONTRACT">Contract</MenuItem>
                    <MenuItem value="LOCUM">Locum</MenuItem>
                    <MenuItem value="INTERNSHIP">Internship</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Shift / work schedule"
                  placeholder="e.g. Day, 24-hour"
                  fullWidth
                  variant="outlined"
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Required experience"
                  placeholder="e.g. 2+ years"
                  fullWidth
                  variant="outlined"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Short summary"
                  placeholder="A brief summary for the job preview..."
                  fullWidth
                  variant="outlined"
                  multiline
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Detailed description *"
                  placeholder="Describe the responsibilities, conditions, and what you expect from the candidate..."
                  fullWidth
                  variant="outlined"
                  multiline
                  rows={6}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 4 }} />

            <Typography variant="h6" fontWeight={750} sx={{ mb: 3 }}>
              Location & conditions
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="City"
                  placeholder="e.g. Kyiv"
                  fullWidth
                  variant="outlined"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Country"
                  placeholder="e.g. Ukraine"
                  fullWidth
                  variant="outlined"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={remote}
                      onChange={(e) => setRemote(e.target.checked)}
                      color="primary"
                    />
                  }
                  label="Remote work available"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={urgent}
                      onChange={(e) => setUrgent(e.target.checked)}
                      color="primary"
                    />
                  }
                  label="Urgent position"
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 4 }} />

            <Typography variant="h6" fontWeight={750} sx={{ mb: 3 }}>
              Compensation
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={3}>
                <TextField
                  label="Min. salary"
                  type="number"
                  fullWidth
                  variant="outlined"
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(e.target.value)}
                  inputProps={{ min: 0 }}
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <TextField
                  label="Max. salary"
                  type="number"
                  fullWidth
                  variant="outlined"
                  value={salaryMax}
                  onChange={(e) => setSalaryMax(e.target.value)}
                  inputProps={{ min: 0 }}
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <FormControl fullWidth>
                  <InputLabel>Pay period</InputLabel>
                  <Select
                    value={salaryPeriod}
                    label="Pay period"
                    onChange={(e) => setSalaryPeriod(e.target.value)}
                  >
                    <MenuItem value="HOUR">Per hour</MenuItem>
                    <MenuItem value="WEEK">Per week</MenuItem>
                    <MenuItem value="YEAR">Per year</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={3}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={currency}
                    label="Currency"
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <MenuItem value="UAH">₴ (UAH)</MenuItem>
                    <MenuItem value="USD">$ (USD)</MenuItem>
                    <MenuItem value="EUR">€ (EUR)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Divider sx={{ my: 4 }} />

            <DynamicListInput
              title="Requirements"
              placeholder="Enter a requirement for the candidate..."
              items={requirements}
              onChange={setRequirements}
            />

            <DynamicListInput
              title="Benefits"
              placeholder="Enter a benefit or perk..."
              items={benefits}
              onChange={setBenefits}
            />
          </CardContent>
        </Card>

        <Stack direction="row" spacing={3} justifyContent="flex-end" sx={{ mt: 4 }}>
          <Button
            variant="outlined"
            disabled={submitting}
            onClick={() => handleSubmit('draft')}
            sx={{ px: 4, py: 1.5 }}
          >
            Save draft
          </Button>
          <Button
            variant="contained"
            color="primary"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}
            onClick={() => handleSubmit('publish')}
            sx={{ px: 4, py: 1.5 }}
          >
            {submitting ? 'Saving…' : 'Publish'}
          </Button>
        </Stack>
      </Container>
    </>
  );
}

export default function NewJobPage() {
  return (
    <RoleGuard allowedRole="EMPLOYER">
      <NewJobPageContent />
    </RoleGuard>
  );
}

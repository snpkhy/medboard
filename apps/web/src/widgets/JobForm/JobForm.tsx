'use client';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import {
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

import { SPECIALIZATIONS, type JobDetail } from '@medboard/shared-types';

import { useI18n } from '../../i18n/I18nProvider';
// TODO(fsd-migration): repoint to ../../ui-kit/DynamicListInput once it moves into ui-kit/.
import { createJob, publishJob, updateJob } from '../../lib/api/jobs';
import { getErrorMessage } from '../../lib/errors';
import { getSpecializationLabel } from '../../lib/specializations';
import { DynamicListInput } from '../../ui-kit/DynamicListInput';

import {
  ActionButton,
  ActionsRow,
  BackButton,
  ErrorAlert,
  FormCard,
  FormCardContent,
  FormContainer,
  HeaderBox,
  PageTitle,
  SectionDivider,
  SectionTitle,
} from './styled';

interface JobFormProps {
  mode: 'create' | 'edit';
  initial?: JobDetail;
}

export function JobForm({ mode, initial }: JobFormProps) {
  const { t } = useI18n();
  const router = useRouter();

  const [title, setTitle] = useState(initial?.title ?? '');
  const [specialization, setSpecialization] = useState(initial?.specialization ?? '');
  const [summary, setSummary] = useState(initial?.summary ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [employmentType, setEmploymentType] = useState<string>(
    initial?.employmentType ?? 'FULL_TIME',
  );
  const [shift, setShift] = useState<string>(initial?.shift ?? '');
  const [experience, setExperience] = useState(initial?.experience ?? '');
  const [salaryMin, setSalaryMin] = useState(
    initial?.salaryMin != null ? String(initial.salaryMin) : '',
  );
  const [salaryMax, setSalaryMax] = useState(
    initial?.salaryMax != null ? String(initial.salaryMax) : '',
  );
  const [salaryPeriod, setSalaryPeriod] = useState<string>(initial?.salaryPeriod ?? 'MONTH');
  const [currency, setCurrency] = useState(initial?.currency ?? 'UAH');
  const [city, setCity] = useState(initial?.city ?? '');
  const [country, setCountry] = useState(initial?.country ?? '');
  const [remote, setRemote] = useState(initial?.remote ?? false);
  const [urgent, setUrgent] = useState(initial?.urgent ?? false);

  const [requirements, setRequirements] = useState<string[]>(initial?.requirements ?? []);
  const [benefits, setBenefits] = useState<string[]>(initial?.benefits ?? []);

  const [createdJobId, setCreatedJobId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (action: 'draft' | 'publish' | 'update') => {
    if (submitting) return;

    if (!title.trim() || !specialization.trim() || !description.trim()) {
      setError(t('jobForm.errRequired'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const min = salaryMin ? parseInt(salaryMin, 10) : undefined;
    const max = salaryMax ? parseInt(salaryMax, 10) : undefined;
    if ((min != null && min < 0) || (max != null && max < 0)) {
      setError(t('jobForm.errNegative'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if ((min == null) !== (max == null)) {
      setError(t('jobForm.errBothSalary'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (min != null && max != null && min > max) {
      setError(t('jobForm.errMinMax'));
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
      if (action === 'update') {
        if (!initial) throw new Error('Missing job to update.');
        await updateJob({ ...input, id: initial.id });
      } else {
        let jobId = createdJobId;
        if (!jobId) {
          jobId = await createJob(input);
          setCreatedJobId(jobId);
        }
        if (action === 'publish') {
          await publishJob(jobId);
        }
      }
      router.push('/dashboard');
    } catch (err: unknown) {
      console.error(err);
      setError(
        getErrorMessage(err, mode === 'edit' ? t('jobForm.errUpdate') : t('jobForm.errCreate')),
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setSubmitting(false);
    }
  };

  const isEdit = mode === 'edit';

  return (
    <FormContainer maxWidth="lg">
      <BackButton onClick={() => router.push('/dashboard')} startIcon={<ArrowBackIcon />}>
        {t('jobForm.backToDashboard')}
      </BackButton>

      <HeaderBox>
        <PageTitle variant="h4" fontWeight={850}>
          {isEdit ? t('jobForm.editTitle') : t('jobForm.createTitle')}
        </PageTitle>
        <Typography variant="body1" color="text.secondary">
          {isEdit ? t('jobForm.editSubtitle') : t('jobForm.createSubtitle')}
        </Typography>
      </HeaderBox>

      {error && <ErrorAlert severity="error">{error}</ErrorAlert>}

      <FormCard variant="outlined">
        <FormCardContent>
          <SectionTitle variant="h6" fontWeight={750}>
            {t('jobForm.basicInfo')}
          </SectionTitle>

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                label={`${t('jobForm.jobTitle')} *`}
                placeholder={t('jobForm.jobTitlePlaceholder')}
                fullWidth
                variant="outlined"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>{t('jobForm.specialization')}</InputLabel>
                <Select
                  value={specialization}
                  label={`${t('jobForm.specialization')} *`}
                  onChange={(e) => setSpecialization(e.target.value)}
                >
                  {SPECIALIZATIONS.map((s) => (
                    <MenuItem key={s} value={s}>
                      {getSpecializationLabel(s, t)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>{t('jobForm.employmentType')}</InputLabel>
                <Select
                  value={employmentType}
                  label={t('jobForm.employmentType')}
                  onChange={(e) => setEmploymentType(e.target.value)}
                >
                  <MenuItem value="FULL_TIME">{t('jobForm.fullTime')}</MenuItem>
                  <MenuItem value="PART_TIME">{t('jobForm.partTime')}</MenuItem>
                  <MenuItem value="CONTRACT">{t('jobForm.contract')}</MenuItem>
                  <MenuItem value="LOCUM">{t('jobForm.locum')}</MenuItem>
                  <MenuItem value="INTERNSHIP">{t('jobForm.internship')}</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>{t('jobForm.shiftSchedule')}</InputLabel>
                <Select
                  value={shift}
                  label={t('jobForm.shiftSchedule')}
                  onChange={(e) => setShift(e.target.value)}
                >
                  <MenuItem value="">{t('jobForm.notSpecified')}</MenuItem>
                  <MenuItem value="DAY">{t('jobs.shifts.DAY')}</MenuItem>
                  <MenuItem value="NIGHT">{t('jobs.shifts.NIGHT')}</MenuItem>
                  <MenuItem value="ROTATING">{t('jobs.shifts.ROTATING')}</MenuItem>
                  <MenuItem value="WEEKEND">{t('jobs.shifts.WEEKEND')}</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                label={t('jobForm.requiredExperience')}
                placeholder={t('jobForm.experiencePlaceholder')}
                fullWidth
                variant="outlined"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label={t('jobForm.shortSummary')}
                placeholder={t('jobForm.summaryPlaceholder')}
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
                label={`${t('jobForm.detailedDescription')} *`}
                placeholder={t('jobForm.descriptionPlaceholder')}
                fullWidth
                variant="outlined"
                multiline
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Grid>
          </Grid>

          <SectionDivider />

          <SectionTitle variant="h6" fontWeight={750}>
            {t('jobForm.locationConditions')}
          </SectionTitle>

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                label={t('jobForm.city')}
                placeholder={t('jobForm.cityPlaceholder')}
                fullWidth
                variant="outlined"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                label={t('jobForm.country')}
                placeholder={t('jobForm.countryPlaceholder')}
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
                label={t('jobForm.remoteAvailable')}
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
                label={t('jobForm.urgentPosition')}
              />
            </Grid>
          </Grid>

          <SectionDivider />

          <SectionTitle variant="h6" fontWeight={750}>
            {t('jobForm.compensation')}
          </SectionTitle>

          <Grid container spacing={3}>
            <Grid item xs={12} sm={3}>
              <TextField
                label={t('jobForm.minSalary')}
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
                label={t('jobForm.maxSalary')}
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
                <InputLabel>{t('jobForm.payPeriod')}</InputLabel>
                <Select
                  value={salaryPeriod}
                  label={t('jobForm.payPeriod')}
                  onChange={(e) => setSalaryPeriod(e.target.value)}
                >
                  <MenuItem value="MONTH">{t('jobForm.perMonth')}</MenuItem>
                  <MenuItem value="HOUR">{t('jobForm.perHour')}</MenuItem>
                  <MenuItem value="WEEK">{t('jobForm.perWeek')}</MenuItem>
                  <MenuItem value="YEAR">{t('jobForm.perYear')}</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>{t('jobForm.currency')}</InputLabel>
                <Select
                  value={currency}
                  label={t('jobForm.currency')}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  <MenuItem value="UAH">₴ (UAH)</MenuItem>
                  <MenuItem value="USD">$ (USD)</MenuItem>
                  <MenuItem value="EUR">€ (EUR)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <SectionDivider />

          <DynamicListInput
            title={t('jobForm.requirements')}
            placeholder={t('jobForm.requirementPlaceholder')}
            items={requirements}
            onChange={setRequirements}
          />

          <DynamicListInput
            title={t('jobForm.benefits')}
            placeholder={t('jobForm.benefitPlaceholder')}
            items={benefits}
            onChange={setBenefits}
          />
        </FormCardContent>
      </FormCard>

      <ActionsRow direction="row" spacing={3} justifyContent="flex-end">
        {isEdit ? (
          <ActionButton
            variant="contained"
            color="primary"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}
            onClick={() => handleSubmit('update')}
          >
            {submitting ? t('jobForm.saving') : t('jobForm.saveChanges')}
          </ActionButton>
        ) : (
          <>
            <ActionButton
              variant="outlined"
              disabled={submitting}
              onClick={() => handleSubmit('draft')}
            >
              {t('jobForm.saveDraft')}
            </ActionButton>
            <ActionButton
              variant="contained"
              color="primary"
              disabled={submitting}
              startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}
              onClick={() => handleSubmit('publish')}
            >
              {submitting ? t('jobForm.saving') : t('jobForm.publish')}
            </ActionButton>
          </>
        )}
      </ActionsRow>
    </FormContainer>
  );
}

import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
} from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';

import { SPECIALIZATION_CATEGORIES, type SpecializationCategoryId } from '@medboard/shared-types';

import { useI18n } from '../../i18n';
import {
  SPECIALIZATIONS,
  getSpecializationCategory,
  getSpecializationCategoryLabel,
  getSpecializationLabel,
  getSpecializationsByCategory,
} from '../../lib/specializations';

import { FieldsWrapper, SelectorContainer } from './styled';

export interface CategorizedSpecializationSelectProps {
  value?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  name?: string;
  required?: boolean;
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
  size?: 'small' | 'medium';
  categoryLabel?: string;
  specializationLabel?: string;
  allowAllSpecializations?: boolean;
  allSpecializationsLabel?: string;
  customOptions?: readonly string[];
}

export function CategorizedSpecializationSelect({
  value = '',
  onChange,
  onBlur,
  name,
  required = false,
  error = false,
  helperText,
  disabled = false,
  size = 'medium',
  categoryLabel,
  specializationLabel,
  allowAllSpecializations = false,
  allSpecializationsLabel,
  customOptions,
}: CategorizedSpecializationSelectProps) {
  const { t } = useI18n();

  const [category, setCategory] = useState<string>(() => {
    return getSpecializationCategory(value) || 'all';
  });

  // Keep category in sync if value changes externally (e.g. form reset or pre-population)
  useEffect(() => {
    if (value) {
      const detected = getSpecializationCategory(value);
      if (detected) {
        setCategory(detected);
      }
    }
  }, [value]);

  const availableOptions = useMemo(() => {
    const list: readonly string[] = (() => {
      if (customOptions && customOptions.length > 0) {
        if (category === 'all') return customOptions;
        const catSpecs = getSpecializationsByCategory(category as SpecializationCategoryId);
        return customOptions.filter((opt) => (catSpecs as readonly string[]).includes(opt));
      }
      if (category === 'all') return SPECIALIZATIONS;
      return getSpecializationsByCategory(category as SpecializationCategoryId);
    })();
    return [...list].sort((a, b) =>
      getSpecializationLabel(a, t).localeCompare(getSpecializationLabel(b, t)),
    );
  }, [category, customOptions, t]);

  const handleCategoryChange = (e: SelectChangeEvent<string>) => {
    const nextCategory = e.target.value;
    setCategory(nextCategory);

    // If current value is not present in the new category, clear it
    if (value && nextCategory !== 'all') {
      const nextSpecs = getSpecializationsByCategory(nextCategory as SpecializationCategoryId);
      if (!(nextSpecs as readonly string[]).includes(value)) {
        onChange('');
      }
    }
  };

  const handleSpecializationChange = (e: SelectChangeEvent<string>) => {
    const nextValue = e.target.value;
    onChange(nextValue);
    if (nextValue && category === 'all') {
      const detected = getSpecializationCategory(nextValue);
      if (detected) {
        setCategory(detected);
      }
    }
  };

  const resolvedCategoryLabel = categoryLabel ?? t('specializationCategories.categoryLabel');
  const resolvedSpecializationLabel =
    specializationLabel ??
    (required ? `${t('jobForm.specialization')} *` : t('jobForm.specialization'));

  return (
    <SelectorContainer>
      <FieldsWrapper>
        <FormControl fullWidth size={size} disabled={disabled}>
          <InputLabel id="specialization-category-label">{resolvedCategoryLabel}</InputLabel>
          <Select
            labelId="specialization-category-label"
            label={resolvedCategoryLabel}
            value={category}
            onChange={handleCategoryChange}
          >
            <MenuItem value="all">{t('specializationCategories.all')}</MenuItem>
            {SPECIALIZATION_CATEGORIES.map((cat) => (
              <MenuItem key={cat.id} value={cat.id}>
                {getSpecializationCategoryLabel(cat.id, t)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth required={required} error={error} size={size} disabled={disabled}>
          <InputLabel id="specialization-select-label">{resolvedSpecializationLabel}</InputLabel>
          <Select
            labelId="specialization-select-label"
            label={resolvedSpecializationLabel}
            name={name}
            value={value}
            onChange={handleSpecializationChange}
            onBlur={onBlur}
          >
            {allowAllSpecializations && (
              <MenuItem value="">
                {allSpecializationsLabel ?? t('specializationCategories.all')}
              </MenuItem>
            )}
            {availableOptions.map((spec) => (
              <MenuItem key={spec} value={spec}>
                {getSpecializationLabel(spec, t)}
              </MenuItem>
            ))}
          </Select>
          {helperText && <FormHelperText>{helperText}</FormHelperText>}
        </FormControl>
      </FieldsWrapper>
    </SelectorContainer>
  );
}

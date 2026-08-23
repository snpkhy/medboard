'use client';

import { TextField } from '@mui/material';
import { type SyntheticEvent, useCallback, useMemo } from 'react';

import { useI18n } from '../../i18n/I18nProvider';

import { StyledAutocomplete } from './styled';

export interface LocationAutocompleteProps {
  /** The full list of suggestions (cities or countries). */
  options: readonly string[];
  /** Current value (controlled). */
  value: string;
  /** Called when the value changes — receives the raw string, not the event. */
  onChange: (value: string) => void;
  /** TextField label. */
  label: string;
  /** TextField placeholder. */
  placeholder?: string;
  /** Pass-through: MUI `size`. */
  size?: 'small' | 'medium';
  /** Pass-through: MUI `fullWidth`. */
  fullWidth?: boolean;
  /** Pass-through: MUI `variant`. */
  variant?: 'outlined' | 'filled' | 'standard';
  /** Error state. */
  error?: boolean;
  /** Helper text shown below the field. */
  helperText?: string;
  /** Called on blur — useful for filter fields that commit on blur. */
  onBlur?: () => void;
  /** Additional sx styling. */
  sx?: Record<string, unknown>;
}

/**
 * A freeSolo MUI Autocomplete pre-wired for location (city or country) fields.
 *
 * Users get filtered suggestions from the static list as they type, but can
 * enter any value (freeSolo) since we don't enforce a closed set.
 */
export function LocationAutocomplete({
  options,
  value,
  onChange,
  label,
  placeholder,
  size,
  fullWidth = true,
  variant = 'outlined',
  error,
  helperText,
  onBlur,
  sx,
}: LocationAutocompleteProps) {
  const { t } = useI18n();

  const handleChange = useCallback(
    (_event: SyntheticEvent, newValue: string | null) => {
      onChange(newValue ?? '');
    },
    [onChange],
  );

  const handleInputChange = useCallback(
    (_event: SyntheticEvent, newInputValue: string) => {
      onChange(newInputValue);
    },
    [onChange],
  );

  // Memoize the mutable copy so Autocomplete doesn't re-sort on every render.
  const mutableOptions = useMemo(() => [...options], [options]);

  return (
    <StyledAutocomplete
      freeSolo
      autoHighlight
      autoSelect={false}
      options={mutableOptions}
      value={value || null}
      onChange={handleChange}
      inputValue={value}
      onInputChange={handleInputChange}
      noOptionsText={t('common.noOptions')}
      sx={sx}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          size={size}
          fullWidth={fullWidth}
          variant={variant}
          error={error}
          helperText={helperText}
          onBlur={onBlur}
        />
      )}
    />
  );
}

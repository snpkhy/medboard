'use client';

import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { InputAdornment } from '@mui/material';
import React, { useState } from 'react';
import type { Control, FieldValues, Path } from 'react-hook-form';
import { Controller } from 'react-hook-form';

import { useI18n } from '../../i18n/I18nProvider';
import { Field, FieldError, FieldLabel, FieldStack, StartAdornment } from '../AuthTextField/styled';

import { LockIcon, VisibilityToggle } from './styled';

interface AuthPasswordFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  placeholder?: string;
  autoComplete?: string;
  errorMessage?: string;
}

export function AuthPasswordField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder = '********',
  autoComplete,
  errorMessage,
}: AuthPasswordFieldProps<T>) {
  const { t } = useI18n();
  const [showPassword, setShowPassword] = useState(false);
  const fieldLabel = label ?? t('auth.passwordLabel');

  return (
    <FieldStack>
      <FieldLabel component="label" htmlFor={name}>
        {fieldLabel}
      </FieldLabel>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Field
            {...field}
            id={name}
            placeholder={placeholder}
            type={showPassword ? 'text' : 'password'}
            autoComplete={autoComplete}
            fullWidth
            error={!!errorMessage}
            InputProps={{
              startAdornment: (
                <StartAdornment position="start">
                  <LockIcon />
                </StartAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <VisibilityToggle
                    onClick={() => setShowPassword((value) => !value)}
                    edge="end"
                    aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                  >
                    {showPassword ? (
                      <VisibilityOffOutlinedIcon fontSize="small" />
                    ) : (
                      <VisibilityOutlinedIcon fontSize="small" />
                    )}
                  </VisibilityToggle>
                </InputAdornment>
              ),
            }}
          />
        )}
      />
      {errorMessage && <FieldError error>{errorMessage}</FieldError>}
    </FieldStack>
  );
}

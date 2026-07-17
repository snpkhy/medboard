'use client';

import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { InputAdornment } from '@mui/material';
import React, { useState } from 'react';
import type { Control, FieldValues, Path } from 'react-hook-form';
import { Controller } from 'react-hook-form';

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
  label = 'Password',
  placeholder = '********',
  autoComplete,
  errorMessage,
}: AuthPasswordFieldProps<T>) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <FieldStack>
      <FieldLabel component="label" htmlFor={name}>
        {label}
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
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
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

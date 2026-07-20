'use client';

import React from 'react';
import type { Control, FieldValues, Path } from 'react-hook-form';
import { Controller } from 'react-hook-form';

import { Field, FieldError, FieldLabel, FieldStack, StartAdornment } from './styled';

interface AuthTextFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  icon?: React.ReactNode;
  errorMessage?: string;
}

export function AuthTextField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  type = 'text',
  autoComplete,
  icon,
  errorMessage,
}: AuthTextFieldProps<T>) {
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
            type={type}
            autoComplete={autoComplete}
            fullWidth
            error={!!errorMessage}
            InputProps={{
              startAdornment: icon ? (
                <StartAdornment position="start">{icon}</StartAdornment>
              ) : undefined,
            }}
          />
        )}
      />
      {errorMessage && <FieldError error>{errorMessage}</FieldError>}
    </FieldStack>
  );
}

'use client';

import { CircularProgress } from '@mui/material';
import React from 'react';

import { SubmitButton } from './styled';

interface AuthSubmitButtonProps {
  label: string;
  busyLabel: string;
  isSubmitting: boolean;
}

export function AuthSubmitButton({ label, busyLabel, isSubmitting }: AuthSubmitButtonProps) {
  return (
    <SubmitButton type="submit" disabled={isSubmitting} variant="contained" fullWidth>
      {isSubmitting ? (
        <>
          <CircularProgress size={18} color="inherit" thickness={5} />
          <span>{busyLabel}</span>
        </>
      ) : (
        <>
          <span>{label}</span>
          <svg
            width="14"
            height="10"
            viewBox="0 0 14 10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9 1L13 5M13 5L9 9M13 5H1"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </>
      )}
    </SubmitButton>
  );
}

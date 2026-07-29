'use client';

import { type TextFieldProps } from '@mui/material';
import { useEffect, useRef, useState } from 'react';

import { RoundedTextField } from './styled';

const DEFAULT_DEBOUNCE_MS = 400;

interface OwnProps {
  /** Committed value from the outside (e.g. a URL search param). */
  value: string;
  /** Called once the user pauses typing, presses Enter, or leaves the field. */
  onCommit: (value: string) => void;
  debounceMs?: number;
}

export type DebouncedTextFieldProps = OwnProps &
  Omit<TextFieldProps, 'value' | 'onChange' | 'onCommit'>;

/**
 * Text field that keeps its own draft state and only reports upward after a
 * pause. Lets a field drive URL state without a navigation per keystroke, while
 * staying in sync when the committed value changes elsewhere (chip removal,
 * "clear all", back button).
 */
export function DebouncedTextField({
  value,
  onCommit,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  ...textFieldProps
}: DebouncedTextFieldProps) {
  const [draft, setDraft] = useState(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Read in the debounce callback so a stale closure can't commit an old value.
  const committedRef = useRef(value);
  committedRef.current = value;

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const commit = (next: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (next === committedRef.current) return;
    onCommit(next);
  };

  return (
    <RoundedTextField
      {...textFieldProps}
      value={draft}
      onChange={(event) => {
        const next = event.target.value;
        setDraft(next);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => commit(next), debounceMs);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') commit(draft);
        textFieldProps.onKeyDown?.(event);
      }}
      onBlur={(event) => {
        commit(draft);
        textFieldProps.onBlur?.(event);
      }}
    />
  );
}

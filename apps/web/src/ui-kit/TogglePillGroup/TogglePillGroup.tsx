'use client';

import React from 'react';

import { Pill, PillRow } from './styled';

export interface TogglePillOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface TogglePillGroupProps<T extends string> {
  options: readonly TogglePillOption<T>[];
  selected: readonly T[];
  onChange: (next: T[]) => void;
  /** Labels the group for assistive tech, since the pills are loose buttons. */
  ariaLabel?: string;
  disabled?: boolean;
}

/**
 * Multi-select rendered as toggle pills. Uses `aria-pressed` buttons rather than
 * checkboxes: a pill reads as a button, and a row of them stays far more compact
 * than a column of checkbox rows.
 */
export function TogglePillGroup<T extends string>({
  options,
  selected,
  onChange,
  ariaLabel,
  disabled = false,
}: TogglePillGroupProps<T>) {
  const toggle = (value: T) => {
    onChange(
      selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value],
    );
  };

  return (
    <PillRow role="group" aria-label={ariaLabel}>
      {options.map((option) => {
        const isSelected = selected.includes(option.value);
        return (
          <Pill
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            selected={isSelected}
            disabled={disabled}
            onClick={() => toggle(option.value)}
          >
            {option.icon}
            {option.label}
          </Pill>
        );
      })}
    </PillRow>
  );
}

interface ToggleSwitchPillProps {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  icon?: React.ReactNode;
  disabled?: boolean;
}

/** Single on/off pill, for standalone booleans like "open to remote". */
export function TogglePill({
  label,
  checked,
  onChange,
  icon,
  disabled = false,
}: ToggleSwitchPillProps) {
  return (
    <Pill
      type="button"
      aria-pressed={checked}
      selected={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      {icon}
      {label}
    </Pill>
  );
}

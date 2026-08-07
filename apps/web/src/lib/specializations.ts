import { SPECIALIZATIONS, type Specialization } from '@medboard/shared-types';

/**
 * Canonical i18n dictionary key for a specialization.
 */
export const specializationKey = (value: string) => `specializations.${value}`;

/**
 * Returns translated display label for a specialization if known,
 * or the raw value as fallback for non-canonical or unmapped strings.
 */
export function getSpecializationLabel(
  value: string | undefined | null,
  t: (key: string) => string,
): string {
  if (!value) return '';
  const key = specializationKey(value);
  const translated = t(key);
  return translated === key ? value : translated;
}

export { SPECIALIZATIONS, type Specialization };

import {
  SPECIALIZATIONS,
  SPECIALIZATION_CATEGORIES,
  type Specialization,
  type SpecializationCategory,
  type SpecializationCategoryId,
} from '@medboard/shared-types';

import { en } from '../i18n/dictionaries/en';
import { uk } from '../i18n/dictionaries/uk';

const DICTIONARIES = { en, uk } as const;

/**
 * Canonical i18n dictionary key for a specialization.
 */
export const specializationKey = (value: string) => `specializations.${value}`;

/**
 * Canonical i18n dictionary key for a specialization category.
 */
export const specializationCategoryKey = (categoryId: string) =>
  `specializationCategories.${categoryId}`;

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

/**
 * Returns translated display label for a specialization category.
 */
export function getSpecializationCategoryLabel(
  categoryId: SpecializationCategoryId | string,
  t: (key: string) => string,
): string {
  if (!categoryId) return '';
  const key = specializationCategoryKey(categoryId);
  const translated = t(key);
  return translated === key ? categoryId : translated;
}

/**
 * Finds the category ID that contains the given specialization, or null.
 */
export function getSpecializationCategory(
  specialization?: string | null,
): SpecializationCategoryId | null {
  if (!specialization) return null;
  // Match directly in categories
  for (const cat of SPECIALIZATION_CATEGORIES) {
    if ((cat.specializations as readonly string[]).includes(specialization)) {
      return cat.id;
    }
  }
  // Check backward compatibility aliases
  if (specialization === 'Registered Nurse' || specialization === 'Surgical Tech') {
    return 'allied_health';
  }
  if (specialization === 'ICU / Critical Care') {
    return 'emergency_care';
  }
  if (specialization === 'Dermatology') {
    return 'therapeutic';
  }
  if (specialization === 'Dentistry') {
    return 'dentistry';
  }
  if (specialization === 'General Practice') {
    return 'therapeutic';
  }
  return null;
}

/**
 * Returns all specializations belonging to a specific category, or all specializations.
 */
export function getSpecializationsByCategory(
  categoryId?: SpecializationCategoryId | string | null,
): readonly string[] {
  if (!categoryId || categoryId === 'all') {
    return SPECIALIZATIONS;
  }
  const cat = SPECIALIZATION_CATEGORIES.find((c) => c.id === categoryId);
  return cat ? cat.specializations : SPECIALIZATIONS;
}

/**
 * Generic helper to sort array items alphabetically based on explicit interface locale.
 */
export function sortByLocale<T>(
  items: readonly T[],
  locale: string,
  getText: (item: T) => string,
): T[] {
  const activeLocale = locale || 'en';
  return [...items].sort((a, b) => {
    const textA = getText(a) ?? '';
    const textB = getText(b) ?? '';
    return textA.localeCompare(textB, activeLocale);
  });
}

/**
 * Sorts specializations by their localized display names according to the current locale.
 */
export function sortSpecialties(
  specializations: readonly string[],
  locale: string,
  t?: (key: string) => string,
): string[] {
  const activeLocale = locale || 'en';
  const getLabel = (spec: string): string => {
    if (t) {
      return getSpecializationLabel(spec, t);
    }
    const dictKey = activeLocale.startsWith('uk') ? 'uk' : 'en';
    const dict = DICTIONARIES[dictKey]?.specializations;
    if (dict && spec in dict) {
      return dict[spec as keyof typeof dict];
    }
    return spec;
  };

  return sortByLocale(specializations, activeLocale, getLabel);
}

export {
  SPECIALIZATIONS,
  SPECIALIZATION_CATEGORIES,
  type Specialization,
  type SpecializationCategory,
  type SpecializationCategoryId,
};

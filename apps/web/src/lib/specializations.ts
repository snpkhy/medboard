import {
  SPECIALIZATIONS,
  SPECIALIZATION_CATEGORIES,
  type Specialization,
  type SpecializationCategory,
  type SpecializationCategoryId,
} from '@medboard/shared-types';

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

export {
  SPECIALIZATIONS,
  SPECIALIZATION_CATEGORIES,
  type Specialization,
  type SpecializationCategory,
  type SpecializationCategoryId,
};

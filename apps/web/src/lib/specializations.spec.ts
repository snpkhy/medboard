import { SPECIALIZATION_CATEGORIES, SPECIALIZATIONS } from '@medboard/shared-types';

import {
  getSpecializationCategory,
  getSpecializationCategoryLabel,
  getSpecializationLabel,
  getSpecializationsByCategory,
  specializationCategoryKey,
  specializationKey,
} from './specializations';

describe('specializations helper', () => {
  it('builds canonical i18n key', () => {
    expect(specializationKey('Cardiology')).toBe('specializations.Cardiology');
    expect(specializationKey('General Surgery')).toBe('specializations.General Surgery');
    expect(specializationCategoryKey('surgical')).toBe('specializationCategories.surgical');
  });

  it('returns translated label when key exists in dictionary', () => {
    const mockT = (key: string) => {
      if (key === 'specializations.Cardiology') return 'Кардіолог';
      if (key === 'specializationCategories.surgical') return 'Хірургічні';
      return key;
    };

    expect(getSpecializationLabel('Cardiology', mockT)).toBe('Кардіолог');
    expect(getSpecializationCategoryLabel('surgical', mockT)).toBe('Хірургічні');
  });

  it('falls back to raw value when translation matches key or is missing', () => {
    const mockT = (key: string) => key;

    expect(getSpecializationLabel('Cardiology', mockT)).toBe('Cardiology');
    expect(getSpecializationLabel('Custom Specialization', mockT)).toBe('Custom Specialization');
    expect(getSpecializationCategoryLabel('unknown_cat', mockT)).toBe('unknown_cat');
  });

  it('returns empty string for undefined or null or empty value', () => {
    const mockT = (key: string) => key;

    expect(getSpecializationLabel(undefined, mockT)).toBe('');
    expect(getSpecializationLabel(null, mockT)).toBe('');
    expect(getSpecializationLabel('', mockT)).toBe('');
    expect(getSpecializationCategoryLabel('', mockT)).toBe('');
  });

  it('finds category for a specialization', () => {
    expect(getSpecializationCategory('General Surgery')).toBe('surgical');
    expect(getSpecializationCategory('Cardiology')).toBe('therapeutic');
    expect(getSpecializationCategory('Therapeutic Dentistry')).toBe('dentistry');
    expect(getSpecializationCategory('Nursing')).toBe('allied_health');
    expect(getSpecializationCategory('Unknown')).toBe(null);
  });

  it('returns specializations by category', () => {
    const surgical = getSpecializationsByCategory('surgical');
    expect(surgical).toContain('General Surgery');
    expect(surgical).toContain('Cardiac Surgery');
    expect(surgical).not.toContain('Cardiology');

    const all = getSpecializationsByCategory('all');
    expect(all.length).toBe(SPECIALIZATIONS.length);
  });

  it('covers all canonical specializations and categories', () => {
    expect(SPECIALIZATION_CATEGORIES.length).toBe(10);
    expect(SPECIALIZATIONS.length).toBeGreaterThanOrEqual(80);
    SPECIALIZATIONS.forEach((s) => {
      expect(specializationKey(s)).toBe(`specializations.${s}`);
    });
  });
});


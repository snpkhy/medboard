import { SPECIALIZATIONS } from '@medboard/shared-types';

import { getSpecializationLabel, specializationKey } from './specializations';

describe('specializations helper', () => {
  it('builds canonical i18n key', () => {
    expect(specializationKey('Cardiology')).toBe('specializations.Cardiology');
    expect(specializationKey('Registered Nurse')).toBe('specializations.Registered Nurse');
  });

  it('returns translated label when key exists in dictionary', () => {
    const mockT = (key: string) => {
      if (key === 'specializations.Cardiology') return 'Кардіологія';
      return key;
    };

    expect(getSpecializationLabel('Cardiology', mockT)).toBe('Кардіологія');
  });

  it('falls back to raw value when translation matches key or is missing', () => {
    const mockT = (key: string) => key;

    expect(getSpecializationLabel('Cardiology', mockT)).toBe('Cardiology');
    expect(getSpecializationLabel('Custom Specialization', mockT)).toBe('Custom Specialization');
  });

  it('returns empty string for undefined or null or empty value', () => {
    const mockT = (key: string) => key;

    expect(getSpecializationLabel(undefined, mockT)).toBe('');
    expect(getSpecializationLabel(null, mockT)).toBe('');
    expect(getSpecializationLabel('', mockT)).toBe('');
  });

  it('covers all canonical specializations', () => {
    expect(SPECIALIZATIONS.length).toBe(20);
    SPECIALIZATIONS.forEach((s) => {
      expect(specializationKey(s)).toBe(`specializations.${s}`);
    });
  });
});

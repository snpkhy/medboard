import { sortByLocale, sortSpecialties } from './specializations';

describe('sortByLocale', () => {
  it('sorts objects using explicit localeCompare with provided locale', () => {
    const items = [{ name: 'Зубний' }, { name: 'Анестезіолог' }, { name: 'Педіатр' }];
    const sortedUk = sortByLocale(items, 'uk', (item) => item.name);

    expect(sortedUk).toEqual([
      { name: 'Анестезіолог' },
      { name: 'Зубний' },
      { name: 'Педіатр' },
    ]);
  });

  it('sorts english strings correctly', () => {
    const items = ['Pediatrics', 'Cardiology', 'Allergology'];
    const sortedEn = sortByLocale(items, 'en', (item) => item);

    expect(sortedEn).toEqual(['Allergology', 'Cardiology', 'Pediatrics']);
  });
});

describe('sortSpecialties', () => {
  const sampleSpecialties = ['Pediatrics', 'Cardiology', 'Family Medicine'];

  it('sorts specializations correctly for "en" locale', () => {
    const sortedEn = sortSpecialties(sampleSpecialties, 'en');

    // In English: Cardiology (C) -> Family Medicine (F) -> Pediatrics (P)
    expect(sortedEn).toEqual(['Cardiology', 'Family Medicine', 'Pediatrics']);
  });

  it('sorts specializations correctly for "uk" locale', () => {
    const sortedUk = sortSpecialties(sampleSpecialties, 'uk');

    // In Ukrainian:
    // Cardiology -> Кардіолог (К)
    // Pediatrics -> Педіатр (П)
    // Family Medicine -> Сімейний лікар (С)
    // Ukrainian alphabetical order: К < П < С
    expect(sortedUk).toEqual(['Cardiology', 'Pediatrics', 'Family Medicine']);
  });

  it('uses custom t function when passed', () => {
    const mockT = (key: string) => {
      if (key === 'specializations.Cardiology') return 'B_Cardio';
      if (key === 'specializations.Pediatrics') return 'A_Pediat';
      return key;
    };

    const sorted = sortSpecialties(['Cardiology', 'Pediatrics'], 'en', mockT);
    expect(sorted).toEqual(['Pediatrics', 'Cardiology']);
  });

  it('does not mutate original array', () => {
    const original = ['Pediatrics', 'Cardiology'];
    const originalCopy = [...original];
    sortSpecialties(original, 'en');
    expect(original).toEqual(originalCopy);
  });
});
//i do money everyday
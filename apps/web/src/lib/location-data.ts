/**
 * Static lists of countries and cities for location autocomplete.
 *
 * Sorted alphabetically. Focused on medical job markets relevant to MedBoard:
 * Ukraine (primary), neighbouring countries, and major global hubs.
 * This is a client-side convenience list — the server does not validate values
 * against this list, so users may type anything (freeSolo).
 */

import countries from 'i18n-iso-countries';
import enLocale from 'i18n-iso-countries/langs/en.json';
import ukLocale from 'i18n-iso-countries/langs/uk.json';

countries.registerLocale(enLocale);
countries.registerLocale(ukLocale);

export function getCountries(locale = 'en'): string[] {
  const countryObj = countries.getNames(locale, { select: 'official' });
  return Object.values(countryObj).sort((a, b) => a.localeCompare(b, locale));
}

export const CITIES = [
  // Ukraine
  'Cherkasy',
  'Chernihiv',
  'Chernivtsi',
  'Dnipro',
  'Ivano-Frankivsk',
  'Kharkiv',
  'Kherson',
  'Khmelnytskyi',
  'Kropyvnytskyi',
  'Kyiv',
  'Lutsk',
  'Lviv',
  'Mykolaiv',
  'Odesa',
  'Poltava',
  'Rivne',
  'Sumy',
  'Ternopil',
  'Uzhhorod',
  'Vinnytsia',
  'Zaporizhzhia',
  'Zhytomyr',
  // Poland
  'Gdansk',
  'Krakow',
  'Lublin',
  'Poznan',
  'Warsaw',
  'Wroclaw',
  // Germany
  'Berlin',
  'Düsseldorf',
  'Frankfurt',
  'Hamburg',
  'Munich',
  // UK
  'Birmingham',
  'Edinburgh',
  'London',
  'Manchester',
  // USA
  'Boston',
  'Chicago',
  'Houston',
  'Los Angeles',
  'New York',
  'San Francisco',
  // Canada
  'Montreal',
  'Toronto',
  'Vancouver',
  // Other European
  'Amsterdam',
  'Barcelona',
  'Brussels',
  'Budapest',
  'Bucharest',
  'Copenhagen',
  'Dublin',
  'Helsinki',
  'Istanbul',
  'Lisbon',
  'Milan',
  'Oslo',
  'Paris',
  'Prague',
  'Rome',
  'Stockholm',
  'Vienna',
  'Zurich',
  // Middle East
  'Dubai',
  'Tel Aviv',
] as const;

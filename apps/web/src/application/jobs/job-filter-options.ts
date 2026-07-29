import { type EmploymentType, type Shift } from '@medboard/shared-types';

/** Filter option order is fixed here so the sidebar and the chip row agree. */
export const EMPLOYMENT_TYPE_OPTIONS: readonly EmploymentType[] = [
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'LOCUM',
  'INTERNSHIP',
];

export const SHIFT_OPTIONS: readonly Shift[] = ['DAY', 'NIGHT', 'ROTATING', 'WEEKEND'];

/** i18n key for an employment type / shift enum value. */
export const employmentTypeKey = (value: string) => `jobs.employmentTypes.${value}`;
export const shiftKey = (value: string) => `jobs.shifts.${value}`;

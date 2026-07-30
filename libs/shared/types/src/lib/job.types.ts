/** Canonical specialization dictionary — the single source for the job form,
 * filters, and landing so free-text values never diverge from filter options. */
export const SPECIALIZATIONS = [
  'Registered Nurse',
  'Emergency Medicine',
  'Anesthesiology',
  'Pediatrics',
  'Family Medicine',
  'Radiology',
  'Surgical Tech',
  'ICU / Critical Care',
  'Physical Therapy',
  'Psychiatry',
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Obstetrics & Gynecology',
  'Oncology',
  'Ophthalmology',
  'Orthopedics',
  'Urology',
  'Dentistry',
  'General Practice',
] as const;

export type Specialization = (typeof SPECIALIZATIONS)[number];

export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'LOCUM' | 'INTERNSHIP';
export type JobStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED';
export type Shift = 'DAY' | 'NIGHT' | 'ROTATING' | 'WEEKEND';
export type SalaryPeriod = 'YEAR' | 'WEEK' | 'HOUR' | 'MONTH';

export interface JobSummary {
  id: string;
  title: string;
  employerName?: string | null;
  summary?: string;
  specialization: string;
  employmentType: EmploymentType;
  shift?: Shift;
  city?: string;
  country?: string;
  remote: boolean;
  urgent: boolean;
  salaryMin?: number;
  salaryMax?: number;
  salaryPeriod: SalaryPeriod;
  currency: string;
  publishedAt?: string;
}

export interface JobDetail extends JobSummary {
  description: string;
  experience?: string;
  requirements: string[];
  benefits: string[];
  employerId: string;
  status: JobStatus;
  createdAt: string;
}

export type JobSortOrder = 'NEWEST' | 'SALARY_DESC' | 'SALARY_ASC';

export interface JobFilter {
  query?: string;
  specializations?: string[];
  employmentTypes?: EmploymentType[];
  shifts?: Shift[];
  city?: string;
  country?: string;
  remote?: boolean;
  urgent?: boolean;
  salaryMin?: number;
  sort?: JobSortOrder;
  limit?: number;
  offset?: number;
}

export interface JobsPage {
  items: JobSummary[];
  total: number;
}

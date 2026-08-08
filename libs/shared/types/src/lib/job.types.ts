export type SpecializationCategoryId =
  | 'therapeutic'
  | 'surgical'
  | 'mens_womens_health'
  | 'sensory_organs'
  | 'dentistry'
  | 'diagnostics'
  | 'emergency_care'
  | 'oncology'
  | 'other_specialties'
  | 'allied_health';

export interface SpecializationCategory {
  id: SpecializationCategoryId;
  specializations: readonly string[];
}

export const SPECIALIZATION_CATEGORIES = [
  {
    id: 'therapeutic',
    specializations: [
      'Family Medicine',
      'Internal Medicine',
      'Pediatrics',
      'Cardiology',
      'Neurology',
      'Gastroenterology',
      'Pulmonology',
      'Endocrinology',
      'Nephrology',
      'Rheumatology',
      'Hematology',
      'Allergology',
      'Immunology',
      'Infectious Diseases',
      'Dermatovenerology',
      'Psychiatry',
      'Psychotherapy',
      'Narcology',
      'Phthisiology',
      'Gerontology',
      'Dietetics',
      'Sports Medicine',
    ],
  },
  {
    id: 'surgical',
    specializations: [
      'General Surgery',
      'Pediatric Surgery',
      'Vascular Surgery',
      'Cardiac Surgery',
      'Neurosurgery',
      'Thoracic Surgery',
      'Abdominal Surgery',
      'Plastic Surgery',
      'Maxillofacial Surgery',
      'Transplantology',
      'Emergency Surgery',
      'Proctology',
      'Traumatology',
      'Orthopedics',
      'Combustiology',
    ],
  },
  {
    id: 'mens_womens_health',
    specializations: [
      'Obstetrics & Gynecology',
      'Reproductive Medicine',
      'Urology',
      'Andrology',
      'Sexology',
    ],
  },
  {
    id: 'sensory_organs',
    specializations: [
      'Ophthalmology',
      'Otolaryngology',
      'Surdology',
      'Otoneurology',
    ],
  },
  {
    id: 'dentistry',
    specializations: [
      'Therapeutic Dentistry',
      'Surgical Dentistry',
      'Orthodontics',
      'Prosthodontics',
      'Periodontics',
      'Endodontics',
      'Pediatric Dentistry',
      'Implantology',
      'Gnathology',
    ],
  },
  {
    id: 'diagnostics',
    specializations: [
      'Ultrasound Diagnostics',
      'Diagnostic Radiography',
      'Radiology',
      'Functional Diagnostics',
      'Laboratory Diagnostics',
      'Pathomorphology',
      'Forensic Medicine',
      'Medical Genetics',
    ],
  },
  {
    id: 'emergency_care',
    specializations: [
      'Anesthesiology',
      'Intensive Care',
      'Emergency Medicine',
      'Urgent Care',
    ],
  },
  {
    id: 'oncology',
    specializations: [
      'Oncology',
      'Oncohematology',
      'Surgical Oncology',
      'Radiation Oncology',
    ],
  },
  {
    id: 'other_specialties',
    specializations: [
      'Physical & Rehabilitation Medicine',
      'Rehabilitation',
      'Physiotherapy',
      'Palliative Care',
      'Epidemiology',
      'Parasitology',
      'Toxicology',
      'Aviation Medicine',
      'Diving Medicine',
      'Occupational Medicine',
      'Public Hygiene',
      'Public Health',
    ],
  },
  {
    id: 'allied_health',
    specializations: [
      'Nursing',
      'Feldsher',
      'Midwifery',
      'Paramedicine',
      'Physical Therapy',
      'Occupational Therapy',
      'Speech Therapy',
      'Clinical Psychology',
      'Pharmacy Specialist',
      'Pharmacy',
      'Laboratory Technician',
      'Radiology Technician',
    ],
  },
] as const satisfies readonly SpecializationCategory[];

/** Canonical specialization dictionary — the single source for the job form,
 * filters, and landing so free-text values never diverge from filter options. */
export const SPECIALIZATIONS = [
  // Therapeutic
  'Family Medicine',
  'Internal Medicine',
  'Pediatrics',
  'Cardiology',
  'Neurology',
  'Gastroenterology',
  'Pulmonology',
  'Endocrinology',
  'Nephrology',
  'Rheumatology',
  'Hematology',
  'Allergology',
  'Immunology',
  'Infectious Diseases',
  'Dermatovenerology',
  'Psychiatry',
  'Psychotherapy',
  'Narcology',
  'Phthisiology',
  'Gerontology',
  'Dietetics',
  'Sports Medicine',
  // Surgical
  'General Surgery',
  'Pediatric Surgery',
  'Vascular Surgery',
  'Cardiac Surgery',
  'Neurosurgery',
  'Thoracic Surgery',
  'Abdominal Surgery',
  'Plastic Surgery',
  'Maxillofacial Surgery',
  'Transplantology',
  'Emergency Surgery',
  'Proctology',
  'Traumatology',
  'Orthopedics',
  'Combustiology',
  // Men's & Women's Health
  'Obstetrics & Gynecology',
  'Reproductive Medicine',
  'Urology',
  'Andrology',
  'Sexology',
  // Sensory Organs
  'Ophthalmology',
  'Otolaryngology',
  'Surdology',
  'Otoneurology',
  // Dentistry
  'Therapeutic Dentistry',
  'Surgical Dentistry',
  'Orthodontics',
  'Prosthodontics',
  'Periodontics',
  'Endodontics',
  'Pediatric Dentistry',
  'Implantology',
  'Gnathology',
  // Diagnostics
  'Ultrasound Diagnostics',
  'Diagnostic Radiography',
  'Radiology',
  'Functional Diagnostics',
  'Laboratory Diagnostics',
  'Pathomorphology',
  'Forensic Medicine',
  'Medical Genetics',
  // Anesthesia & Emergency Care
  'Anesthesiology',
  'Intensive Care',
  'Emergency Medicine',
  'Urgent Care',
  // Oncology
  'Oncology',
  'Oncohematology',
  'Surgical Oncology',
  'Radiation Oncology',
  // Other Specialties
  'Physical & Rehabilitation Medicine',
  'Rehabilitation',
  'Physiotherapy',
  'Palliative Care',
  'Epidemiology',
  'Parasitology',
  'Toxicology',
  'Aviation Medicine',
  'Diving Medicine',
  'Occupational Medicine',
  'Public Hygiene',
  'Public Health',
  // Allied Health & Nursing
  'Nursing',
  'Feldsher',
  'Midwifery',
  'Paramedicine',
  'Physical Therapy',
  'Occupational Therapy',
  'Speech Therapy',
  'Clinical Psychology',
  'Pharmacy Specialist',
  'Pharmacy',
  'Laboratory Technician',
  'Radiology Technician',
  // Backward-compatibility aliases
  'Registered Nurse',
  'ICU / Critical Care',
  'Surgical Tech',
  'Dermatology',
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

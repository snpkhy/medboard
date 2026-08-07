export type UserRole = 'DOCTOR' | 'EMPLOYER' | 'ADMIN';

export interface UserPublic {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
}

export interface DoctorSummary {
  userId: string;
  firstName: string;
  lastName: string;
  specialization: string;
  yearsOfExp: number;
  bio?: string | null;
  city?: string | null;
  country?: string | null;
  openToRemote: boolean;
  openToRelocation: boolean;
  availableFrom?: string | null;
}

export interface DoctorSearchFilter {
  specialization?: string;
  city?: string;
  minExperience?: number;
  openToRemote?: boolean;
  openToRelocation?: boolean;
  limit?: number;
  offset?: number;
}

export interface DoctorsPage {
  items: DoctorSummary[];
  total: number;
}

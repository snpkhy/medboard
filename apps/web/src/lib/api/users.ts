import {
  type EmploymentType,
  type SalaryPeriod,
  type Shift,
  type DoctorSearchFilter,
  type DoctorsPage,
} from '@medboard/shared-types';
import { gql, type GraphQLClient } from 'graphql-request';

import { gqlClient } from '../graphql/client';

/** Selection shared by the `me` query and the doctor-profile mutation. */
const DOCTOR_PROFILE_FIELDS = gql`
  fragment DoctorProfileFields on DoctorProfile {
    id
    specialization
    yearsOfExp
    licenseNumber
    city
    country
    bio
    employmentPreferences
    shiftPreferences
    openToRemote
    openToRelocation
    desiredSalaryMin
    desiredSalaryMax
    desiredSalaryCurrency
    desiredSalaryPeriod
    availableFrom
    languages
  }
`;

const CERTIFICATE_FIELDS = gql`
  fragment CertificateFields on Certificate {
    id
    title
    issuer
    issuedAt
    expiresAt
    fileName
    mimeType
    verified
    fileUrl
    createdAt
  }
`;

const ME_QUERY = gql`
  ${CERTIFICATE_FIELDS}
  ${DOCTOR_PROFILE_FIELDS}
  query Me {
    me {
      id
      email
      role
      firstName
      lastName
      avatarUrl
      doctorProfile {
        ...DoctorProfileFields
        certificates {
          ...CertificateFields
        }
      }
      employerProfile {
        id
        companyName
        website
        description
        city
        country
      }
    }
  }
`;

export const UPDATE_AVATAR_MUTATION = gql`
  mutation UpdateAvatar($input: UpdateAvatarInput!) {
    updateAvatar(input: $input) {
      id
      avatarUrl
    }
  }
`;

const UPDATE_DOCTOR_PROFILE_MUTATION = gql`
  ${DOCTOR_PROFILE_FIELDS}
  mutation UpdateDoctorProfile($input: UpdateDoctorProfileInput!) {
    updateDoctorProfile(input: $input) {
      ...DoctorProfileFields
    }
  }
`;

const UPDATE_EMPLOYER_PROFILE_MUTATION = gql`
  mutation UpdateEmployerProfile($input: UpdateEmployerProfileInput!) {
    updateEmployerProfile(input: $input) {
      id
      companyName
      website
      description
      city
      country
    }
  }
`;

export interface Certificate {
  id: string;
  title: string;
  issuer?: string | null;
  issuedAt?: string | null;
  expiresAt?: string | null;
  fileName: string;
  mimeType: string;
  verified: boolean;
  fileUrl: string;
  createdAt: string;
}

export interface DoctorProfile {
  id: string;
  specialization?: string;
  yearsOfExp?: number;
  licenseNumber?: string | null;
  city?: string;
  country?: string;
  bio?: string;
  certificates?: Certificate[];
  /* Job-search preferences. Empty lists mean "no preference stated". */
  employmentPreferences?: EmploymentType[];
  shiftPreferences?: Shift[];
  openToRemote?: boolean;
  openToRelocation?: boolean;
  desiredSalaryMin?: number | null;
  desiredSalaryMax?: number | null;
  desiredSalaryCurrency?: string | null;
  desiredSalaryPeriod?: SalaryPeriod | null;
  /** ISO date string; the field is date-only on the server. */
  availableFrom?: string | null;
  languages?: string[];
}

export interface EmployerProfile {
  id: string;
  companyName?: string;
  website?: string;
  description?: string;
  city?: string;
  country?: string;
}

export interface User {
  id: string;
  email: string;
  role: 'DOCTOR' | 'EMPLOYER' | 'ADMIN';
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  createdAt: string;
  doctorProfile?: DoctorProfile | null;
  employerProfile?: EmployerProfile | null;
}

export interface DoctorSummary {
  userId: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  specialization: string;
  yearsOfExp?: number;
  bio?: string;
  city?: string;
  country?: string;
  openToRemote?: boolean;
  openToRelocation?: boolean;
  availableFrom?: string | null;
}

export interface MeResponse {
  me: User;
}

export async function getMe(client: GraphQLClient = gqlClient): Promise<User> {
  const data = await client.request<MeResponse>(ME_QUERY);
  return data.me;
}

/**
 * Identity only — no profile, no certificates. The app-wide auth state needs the
 * authoritative role on every page, so it must not drag the full `me` payload
 * (which includes every certificate) along with it.
 */
const AUTH_ME_QUERY = gql`
  query AuthMe {
    me {
      id
      email
      role
      firstName
      lastName
      avatarUrl
    }
  }
`;

export type AuthUser = Pick<User, 'id' | 'email' | 'role' | 'firstName' | 'lastName' | 'avatarUrl'>;

export async function fetchAuthUser(client: GraphQLClient = gqlClient): Promise<AuthUser> {
  const data = await client.request<{ me: AuthUser }>(AUTH_ME_QUERY);
  return data.me;
}

export interface UpdateDoctorProfileInput {
  specialization?: string;
  yearsOfExp?: number;
  licenseNumber?: string;
  city?: string;
  country?: string;
  bio?: string;
  employmentPreferences?: EmploymentType[];
  shiftPreferences?: Shift[];
  openToRemote?: boolean;
  openToRelocation?: boolean;
  desiredSalaryMin?: number | null;
  desiredSalaryMax?: number | null;
  desiredSalaryCurrency?: string | null;
  desiredSalaryPeriod?: SalaryPeriod | null;
  availableFrom?: string | null;
  languages?: string[];
}

export async function updateDoctorProfile(input: UpdateDoctorProfileInput): Promise<DoctorProfile> {
  const data = await gqlClient.request<{ updateDoctorProfile: DoctorProfile }>(
    UPDATE_DOCTOR_PROFILE_MUTATION,
    { input },
  );
  return data.updateDoctorProfile;
}

export interface UpdateEmployerProfileInput {
  companyName?: string;
  website?: string;
  description?: string;
  city?: string;
  country?: string;
}

export async function updateEmployerProfile(
  input: UpdateEmployerProfileInput,
): Promise<EmployerProfile> {
  const data = await gqlClient.request<{ updateEmployerProfile: EmployerProfile }>(
    UPDATE_EMPLOYER_PROFILE_MUTATION,
    { input },
  );
  return data.updateEmployerProfile;
}

const ADD_CERTIFICATE_MUTATION = gql`
  ${CERTIFICATE_FIELDS}
  mutation AddCertificate($input: AddCertificateInput!) {
    addCertificate(input: $input) {
      ...CertificateFields
    }
  }
`;

const DELETE_CERTIFICATE_MUTATION = gql`
  mutation DeleteCertificate($id: ID!) {
    deleteCertificate(id: $id)
  }
`;

const DOCTOR_PUBLIC_PROFILE_QUERY = gql`
  ${CERTIFICATE_FIELDS}
  query DoctorPublicProfile($userId: ID!) {
    doctorPublicProfile(userId: $userId) {
      userId
      firstName
      lastName
      avatarUrl
      profile {
        id
        specialization
        yearsOfExp
        city
        country
        bio
        certificates {
          ...CertificateFields
        }
      }
    }
  }
`;

export interface AddCertificateInput {
  title: string;
  issuer?: string;
  issuedAt?: string;
  expiresAt?: string;
  fileName: string;
  mimeType: string;
  fileBase64: string;
}

export async function addCertificate(input: AddCertificateInput): Promise<Certificate> {
  const data = await gqlClient.request<{ addCertificate: Certificate }>(ADD_CERTIFICATE_MUTATION, {
    input,
  });
  return data.addCertificate;
}

export async function deleteCertificate(id: string): Promise<string> {
  const data = await gqlClient.request<{ deleteCertificate: string }>(DELETE_CERTIFICATE_MUTATION, {
    id,
  });
  return data.deleteCertificate;
}

export interface DoctorPublicProfile {
  userId: string;
  firstName: string;
  lastName: string;
  profile?: DoctorProfile | null;
}

export async function fetchDoctorPublicProfile(
  userId: string,
  client: GraphQLClient = gqlClient,
): Promise<DoctorPublicProfile> {
  const data = await client.request<{ doctorPublicProfile: DoctorPublicProfile }>(
    DOCTOR_PUBLIC_PROFILE_QUERY,
    { userId },
  );
  return data.doctorPublicProfile;
}

const SEARCH_DOCTORS_QUERY = gql`
  query SearchDoctors($filter: DoctorSearchInput) {
    searchDoctors(filter: $filter) {
      items {
        userId
        firstName
        lastName
        avatarUrl
        specialization
        yearsOfExp
        bio
        city
        country
        openToRemote
        openToRelocation
        availableFrom
      }
      total
    }
  }
`;

export async function fetchDoctors(
  filter: DoctorSearchFilter = {},
  client: GraphQLClient = gqlClient,
): Promise<DoctorsPage | null> {
  try {
    const data = await client.request<{ searchDoctors: DoctorsPage }>(SEARCH_DOCTORS_QUERY, {
      filter,
    });
    return data.searchDoctors;
  } catch (err) {
    console.error('FETCH DOCTORS ERROR:', err);
    return null;
  }
}

export interface UpdateAvatarInput {
  base64Image: string;
  mimeType: string;
}

export async function updateAvatar(
  input: UpdateAvatarInput,
): Promise<{ id: string; avatarUrl: string }> {
  const data = await gqlClient.request<{ updateAvatar: { id: string; avatarUrl: string } }>(
    UPDATE_AVATAR_MUTATION,
    { input },
  );
  return data.updateAvatar;
}

export const DELETE_AVATAR_MUTATION = gql`
  mutation DeleteAvatar {
    deleteAvatar {
      id
      avatarUrl
    }
  }
`;

export async function deleteAvatar(): Promise<{ id: string; avatarUrl: string | null }> {
  const data = await gqlClient.request<{ deleteAvatar: { id: string; avatarUrl: string | null } }>(
    DELETE_AVATAR_MUTATION,
  );
  return data.deleteAvatar;
}

export const DELETE_ACCOUNT_MUTATION = gql`
  mutation DeleteAccount {
    deleteAccount
  }
`;

export async function deleteAccount(): Promise<boolean> {
  const data = await gqlClient.request<{ deleteAccount: boolean }>(DELETE_ACCOUNT_MUTATION);
  return data.deleteAccount;
}

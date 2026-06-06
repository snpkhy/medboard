import { gql } from 'graphql-request';
import { getAuthorizedClient } from '../graphql/client';

const ME_QUERY = gql`
  query Me {
    me {
      id
      role
      firstName
      lastName
      doctorProfile {
        id
        specialization
        experience
        location
        bio
      }
      employerProfile {
        id
        companyName
        companySize
        industry
        website
        bio
      }
    }
  }
`;

const UPDATE_DOCTOR_PROFILE_MUTATION = gql`
  mutation UpdateDoctorProfile($input: UpdateDoctorProfileInput!) {
    updateDoctorProfile(input: $input) {
      id
      specialization
      experience
      location
      bio
    }
  }
`;

const UPDATE_EMPLOYER_PROFILE_MUTATION = gql`
  mutation UpdateEmployerProfile($input: UpdateEmployerProfileInput!) {
    updateEmployerProfile(input: $input) {
      id
      companyName
      companySize
      industry
      website
      bio
    }
  }
`;

export interface DoctorProfile {
  id: string;
  specialization?: string;
  experience?: string;
  location?: string;
  bio?: string;
}

export interface EmployerProfile {
  id: string;
  companyName?: string;
  companySize?: string;
  industry?: string;
  website?: string;
  bio?: string;
}

export interface User {
  id: string;
  role: 'DOCTOR' | 'EMPLOYER';
  firstName?: string;
  lastName?: string;
  doctorProfile?: DoctorProfile;
  employerProfile?: EmployerProfile;
}

export interface MeResponse {
  me: User;
}

export async function getMe(): Promise<User> {
  const client = await getAuthorizedClient();
  const data = await client.request<MeResponse>(ME_QUERY);
  return data.me;
}

export interface UpdateDoctorProfileInput {
  specialization?: string;
  experience?: string;
  location?: string;
  bio?: string;
}

export async function updateDoctorProfile(input: UpdateDoctorProfileInput): Promise<DoctorProfile> {
  const client = await getAuthorizedClient();
  const data = await client.request<{ updateDoctorProfile: DoctorProfile }>(
    UPDATE_DOCTOR_PROFILE_MUTATION,
    { input }
  );
  return data.updateDoctorProfile;
}

export interface UpdateEmployerProfileInput {
  companyName?: string;
  companySize?: string;
  industry?: string;
  website?: string;
  bio?: string;
}

export async function updateEmployerProfile(input: UpdateEmployerProfileInput): Promise<EmployerProfile> {
  const client = await getAuthorizedClient();
  const data = await client.request<{ updateEmployerProfile: EmployerProfile }>(
    UPDATE_EMPLOYER_PROFILE_MUTATION,
    { input }
  );
  return data.updateEmployerProfile;
}

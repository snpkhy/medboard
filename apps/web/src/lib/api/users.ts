import { gql, type GraphQLClient } from 'graphql-request';
import { gqlClient } from '../graphql/client';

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
        yearsOfExp
        city
        country
        bio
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

const UPDATE_DOCTOR_PROFILE_MUTATION = gql`
  mutation UpdateDoctorProfile($input: UpdateDoctorProfileInput!) {
    updateDoctorProfile(input: $input) {
      id
      specialization
      yearsOfExp
      city
      country
      bio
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

export interface DoctorProfile {
  id: string;
  specialization?: string;
  yearsOfExp?: number;
  city?: string;
  country?: string;
  bio?: string;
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
  role: 'DOCTOR' | 'EMPLOYER';
  firstName?: string;
  lastName?: string;
  doctorProfile?: DoctorProfile;
  employerProfile?: EmployerProfile;
}

export interface MeResponse {
  me: User;
}

/**
 * Server Components must pass a client from `createServerGqlClient()` —
 * the default browser client cannot forward auth cookies server-side.
 */
export async function getMe(client: GraphQLClient = gqlClient): Promise<User> {
  const data = await client.request<MeResponse>(ME_QUERY);
  return data.me;
}

export interface UpdateDoctorProfileInput {
  specialization?: string;
  yearsOfExp?: number;
  city?: string;
  country?: string;
  bio?: string;
}

export async function updateDoctorProfile(input: UpdateDoctorProfileInput): Promise<DoctorProfile> {
  const data = await gqlClient.request<{ updateDoctorProfile: DoctorProfile }>(
    UPDATE_DOCTOR_PROFILE_MUTATION,
    { input }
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

export async function updateEmployerProfile(input: UpdateEmployerProfileInput): Promise<EmployerProfile> {
  const data = await gqlClient.request<{ updateEmployerProfile: EmployerProfile }>(
    UPDATE_EMPLOYER_PROFILE_MUTATION,
    { input }
  );
  return data.updateEmployerProfile;
}

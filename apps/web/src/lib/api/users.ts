import { gql, type GraphQLClient } from 'graphql-request';

import { gqlClient } from '../graphql/client';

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
  query Me {
    me {
      id
      email
      role
      firstName
      lastName
      doctorProfile {
        id
        specialization
        yearsOfExp
        licenseNumber
        city
        country
        bio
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

const UPDATE_DOCTOR_PROFILE_MUTATION = gql`
  mutation UpdateDoctorProfile($input: UpdateDoctorProfileInput!) {
    updateDoctorProfile(input: $input) {
      id
      specialization
      yearsOfExp
      licenseNumber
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
  email?: string;
  role: 'DOCTOR' | 'EMPLOYER';
  firstName?: string;
  lastName?: string;
  doctorProfile?: DoctorProfile;
  employerProfile?: EmployerProfile;
}

export interface MeResponse {
  me: User;
}

export async function getMe(client: GraphQLClient = gqlClient): Promise<User> {
  const data = await client.request<MeResponse>(ME_QUERY);
  return data.me;
}

export interface UpdateDoctorProfileInput {
  specialization?: string;
  yearsOfExp?: number;
  licenseNumber?: string;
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
  const data = await gqlClient.request<{ addCertificate: Certificate }>(
    ADD_CERTIFICATE_MUTATION,
    { input }
  );
  return data.addCertificate;
}

export async function deleteCertificate(id: string): Promise<string> {
  const data = await gqlClient.request<{ deleteCertificate: string }>(
    DELETE_CERTIFICATE_MUTATION,
    { id }
  );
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
    { userId }
  );
  return data.doctorPublicProfile;
}

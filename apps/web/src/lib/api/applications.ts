import { gql } from 'graphql-request';

import { type JobSummary } from '@medboard/shared-types';

import { gqlClient } from '../graphql/client';

/** A doctor's own application, as returned by the `myApplications` query. */
export interface ApplicationView {
  id: string;
  jobId: string;
  status: string;
  createdAt: string;
  job: Pick<
    JobSummary,
    | 'id'
    | 'title'
    | 'employerName'
    | 'city'
    | 'country'
    | 'salaryMin'
    | 'salaryMax'
    | 'salaryPeriod'
    | 'currency'
  > & { employerId: string };
}

interface ApplicantProfile {
  specialization?: string;
  yearsOfExp?: number;
  bio?: string | null;
  city?: string | null;
  country?: string | null;
}

interface Applicant {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  doctorProfile?: ApplicantProfile | null;
}

/** An application as seen by an employer for one of their jobs. */
export interface JobApplicationRow {
  id: string;
  jobId: string;
  doctorId: string;
  coverLetter?: string | null;
  status: string;
  createdAt: string;
  doctor: Applicant;
}

const APPLY_TO_JOB_MUTATION = gql`
  mutation ApplyToJob($jobId: ID!, $coverLetter: String) {
    applyToJob(jobId: $jobId, coverLetter: $coverLetter)
  }
`;

const WITHDRAW_APPLICATION_MUTATION = gql`
  mutation WithdrawApplication($id: ID!) {
    withdrawApplication(id: $id)
  }
`;

const UPDATE_APPLICATION_STATUS_MUTATION = gql`
  mutation UpdateApplicationStatus($id: ID!, $status: ApplicationStatus!) {
    updateApplicationStatus(id: $id, status: $status)
  }
`;

const MY_APPLICATIONS_QUERY = gql`
  query MyApplications {
    myApplications {
      id
      jobId
      status
      createdAt
      job {
        id
        title
        employerName
        city
        country
        salaryMin
        salaryMax
        salaryPeriod
        currency
        employerId
      }
    }
  }
`;

const MY_APPLICATION_STATUS_QUERY = gql`
  query MyApplications {
    myApplications {
      id
      jobId
      status
    }
  }
`;

const JOB_APPLICATIONS_QUERY = gql`
  query JobApplications($jobId: ID!) {
    jobApplications(jobId: $jobId) {
      id
      jobId
      doctorId
      coverLetter
      status
      createdAt
      doctor {
        id
        email
        firstName
        lastName
        doctorProfile {
          specialization
          yearsOfExp
          bio
          city
          country
        }
      }
    }
  }
`;

export async function applyToJob(jobId: string, coverLetter?: string): Promise<string> {
  const data = await gqlClient.request<{ applyToJob: string }>(APPLY_TO_JOB_MUTATION, {
    jobId,
    coverLetter,
  });
  return data.applyToJob;
}

export async function withdrawApplication(id: string): Promise<string> {
  const data = await gqlClient.request<{ withdrawApplication: string }>(
    WITHDRAW_APPLICATION_MUTATION,
    { id },
  );
  return data.withdrawApplication;
}

export async function updateApplicationStatus(id: string, status: string): Promise<string> {
  const data = await gqlClient.request<{ updateApplicationStatus: string }>(
    UPDATE_APPLICATION_STATUS_MUTATION,
    { id, status },
  );
  return data.updateApplicationStatus;
}

export async function fetchMyApplications(): Promise<ApplicationView[]> {
  const data = await gqlClient.request<{ myApplications: ApplicationView[] }>(
    MY_APPLICATIONS_QUERY,
  );
  return data.myApplications;
}

export async function fetchJobApplications(jobId: string): Promise<JobApplicationRow[]> {
  const data = await gqlClient.request<{ jobApplications: JobApplicationRow[] }>(
    JOB_APPLICATIONS_QUERY,
    { jobId },
  );
  return data.jobApplications;
}

export async function checkMyApplicationStatus(
  jobId: string,
): Promise<{ hasApplied: boolean; applicationId?: string; status?: string }> {
  try {
    const data = await gqlClient.request<{
      myApplications: { id: string; jobId: string; status: string }[];
    }>(MY_APPLICATION_STATUS_QUERY);
    const match = data.myApplications.find((a) => a.jobId === jobId && a.status !== 'WITHDRAWN');
    return match
      ? { hasApplied: true, applicationId: match.id, status: match.status }
      : { hasApplied: false };
  } catch {
    return { hasApplied: false };
  }
}

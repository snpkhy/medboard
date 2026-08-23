import {
  type JobDetail,
  type JobFilter,
  type JobsPage,
  type JobSummary,
} from '@medboard/shared-types';
import { gql, type GraphQLClient } from 'graphql-request';


import { gqlClient } from '../graphql/client';

export interface CreateJobInput {
  title: string;
  specialization: string;
  summary?: string;
  description: string;
  employmentType: string;
  shift?: string;
  experience?: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryPeriod: string;
  currency: string;
  city?: string;
  country?: string;
  remote: boolean;
  urgent: boolean;
  requirements: string[];
  benefits: string[];
}

const JOBS_QUERY = gql`
  query Jobs($filter: JobFilterInput) {
    jobs(filter: $filter) {
      items {
        id
        title
        employerName
        summary
        specialization
        employmentType
        shift
        city
        country
        remote
        urgent
        salaryMin
        salaryMax
        salaryPeriod
        currency
        publishedAt
      }
      total
    }
  }
`;

const JOB_QUERY = gql`
  query Job($id: ID!) {
    job(id: $id) {
      id
      title
      employerName
      summary
      description
      specialization
      employmentType
      shift
      experience
      city
      country
      remote
      urgent
      salaryMin
      salaryMax
      salaryPeriod
      currency
      requirements
      benefits
      employerId
      status
      publishedAt
      createdAt
    }
  }
`;

export async function fetchJobs(
  filter: JobFilter = {},
  client: GraphQLClient = gqlClient,
): Promise<JobsPage | null> {
  try {
    const data = await client.request<{ jobs: JobsPage }>(JOBS_QUERY, { filter });
    return data.jobs;
  } catch (err) {
    console.error('FETCH JOBS ERROR:', err);
    return null;
  }
}

export async function fetchJob(
  id: string,
  client: GraphQLClient = gqlClient,
): Promise<JobDetail | null> {
  try {
    const data = await client.request<{ job: JobDetail }>(JOB_QUERY, { id });
    return data.job;
  } catch {
    return null;
  }
}

const CREATE_JOB_MUTATION = gql`
  mutation CreateJob($input: CreateJobInputType!) {
    createJob(input: $input)
  }
`;

const UPDATE_JOB_MUTATION = gql`
  mutation UpdateJob($input: UpdateJobInputType!) {
    updateJob(input: $input)
  }
`;

const PUBLISH_JOB_MUTATION = gql`
  mutation PublishJob($id: ID!) {
    publishJob(id: $id)
  }
`;

const CLOSE_JOB_MUTATION = gql`
  mutation CloseJob($id: ID!) {
    closeJob(id: $id)
  }
`;

const MY_JOBS_QUERY = gql`
  query MyJobs {
    myJobs {
      id
      title
      summary
      description
      specialization
      employmentType
      shift
      experience
      city
      country
      remote
      urgent
      salaryMin
      salaryMax
      salaryPeriod
      currency
      requirements
      benefits
      employerId
      status
      createdAt
    }
  }
`;

export async function createJob(input: CreateJobInput): Promise<string> {
  const data = await gqlClient.request<{ createJob: string }>(CREATE_JOB_MUTATION, {
    input,
  });
  return data.createJob;
}

export async function updateJob(input: CreateJobInput & { id: string }): Promise<string> {
  const data = await gqlClient.request<{ updateJob: string }>(UPDATE_JOB_MUTATION, {
    input,
  });
  return data.updateJob;
}

export async function publishJob(id: string): Promise<string> {
  const data = await gqlClient.request<{ publishJob: string }>(PUBLISH_JOB_MUTATION, { id });
  return data.publishJob;
}

export async function closeJob(id: string): Promise<string> {
  const data = await gqlClient.request<{ closeJob: string }>(CLOSE_JOB_MUTATION, { id });
  return data.closeJob;
}

export async function fetchMyJobs(): Promise<JobDetail[]> {
  const data = await gqlClient.request<{ myJobs: JobDetail[] }>(MY_JOBS_QUERY);
  return data.myJobs;
}

const SAVED_JOBS_QUERY = gql`
  query SavedJobs {
    savedJobs {
      id
      title
      employerName
      summary
      specialization
      employmentType
      shift
      city
      country
      remote
      urgent
      salaryMin
      salaryMax
      salaryPeriod
      currency
      publishedAt
    }
  }
`;

const SAVED_JOB_IDS_QUERY = gql`
  query SavedJobIds {
    savedJobIds
  }
`;

const SAVE_JOB_MUTATION = gql`
  mutation SaveJob($jobId: ID!) {
    saveJob(jobId: $jobId)
  }
`;

const UNSAVE_JOB_MUTATION = gql`
  mutation UnsaveJob($jobId: ID!) {
    unsaveJob(jobId: $jobId)
  }
`;

export async function fetchSavedJobs(client: GraphQLClient = gqlClient): Promise<JobSummary[]> {
  const data = await client.request<{ savedJobs: JobSummary[] }>(SAVED_JOBS_QUERY);
  return data.savedJobs;
}

export async function fetchSavedJobIds(): Promise<string[]> {
  const data = await gqlClient.request<{ savedJobIds: string[] }>(SAVED_JOB_IDS_QUERY);
  return data.savedJobIds;
}

export async function saveJob(jobId: string): Promise<string> {
  const data = await gqlClient.request<{ saveJob: string }>(SAVE_JOB_MUTATION, { jobId });
  return data.saveJob;
}

export async function unsaveJob(jobId: string): Promise<string> {
  const data = await gqlClient.request<{ unsaveJob: string }>(UNSAVE_JOB_MUTATION, { jobId });
  return data.unsaveJob;
}

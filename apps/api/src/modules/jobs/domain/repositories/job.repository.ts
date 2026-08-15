import { Job } from '../entities/job.entity';
import { EmploymentType } from '../value-objects/employment-type.vo';
import { Shift } from '../value-objects/shift.vo';

export type JobSortOrder = 'NEWEST' | 'SALARY_DESC' | 'SALARY_ASC';

export interface JobSearchCriteria {
  query?: string;
  specializations?: string[];
  employmentTypes?: EmploymentType[];
  shifts?: Shift[];
  city?: string;
  country?: string;
  remote?: boolean;
  urgent?: boolean;
  salaryMin?: number;
  currency?: string;
  publishedOnly?: boolean;
  employerId?: string;
  sort?: JobSortOrder;
  limit?: number;
  offset?: number;
}

export interface JobRepository {
  findById(id: string): Promise<Job | null>;
  search(criteria: JobSearchCriteria): Promise<Job[]>;
  count(criteria: JobSearchCriteria): Promise<number>;
  save(job: Job): Promise<void>;
  delete(id: string): Promise<void>;
}

export const JOB_REPOSITORY = Symbol('JobRepository');

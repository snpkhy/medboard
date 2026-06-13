import { Job } from '../../src/modules/jobs/domain/entities/job.entity';
import { EmploymentType } from '../../src/modules/jobs/domain/value-objects/employment-type.vo';
import { JobStatus } from '../../src/modules/jobs/domain/value-objects/job-status.vo';
import { SalaryPeriod } from '../../src/modules/jobs/domain/value-objects/salary-period.vo';
import { SalaryRange } from '../../src/modules/jobs/domain/value-objects/salary-range.vo';

export function makeJob(
  overrides: Partial<{
    id: string;
    employerId: string;
    status: JobStatus;
    salary: SalaryRange;
    title: string;
  }> = {},
): Job {
  return Job.restore(overrides.id ?? 'job-1', {
    employerId: overrides.employerId ?? 'emp-1',
    title: overrides.title ?? 'ICU Nurse',
    description: 'Care for patients',
    summary: undefined,
    specialization: 'Critical Care',
    employmentType: EmploymentType.FULL_TIME,
    shift: undefined,
    experience: undefined,
    salary: overrides.salary,
    salaryPeriod: SalaryPeriod.YEAR,
    requirements: [],
    benefits: [],
    city: undefined,
    country: undefined,
    remote: false,
    urgent: false,
    status: overrides.status ?? JobStatus.PUBLISHED,
    publishedAt: overrides.status === JobStatus.PUBLISHED ? new Date() : undefined,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

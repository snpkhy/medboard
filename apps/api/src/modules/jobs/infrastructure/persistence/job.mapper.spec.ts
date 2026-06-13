import { EmploymentType } from '../../domain/value-objects/employment-type.vo';
import { JobStatus } from '../../domain/value-objects/job-status.vo';
import { SalaryPeriod } from '../../domain/value-objects/salary-period.vo';

import { JobMapper } from './job.mapper';

function row(overrides: Record<string, unknown> = {}): any {
  return {
    id: 'job-1',
    employerId: 'emp-1',
    title: 'Nurse',
    description: 'desc',
    summary: null,
    specialization: 'ICU',
    employmentType: 'FULL_TIME',
    shift: null,
    experience: null,
    salaryMin: 100,
    salaryMax: 200,
    currency: 'USD',
    salaryPeriod: 'YEAR',
    requirements: ['BLS'],
    benefits: ['401k'],
    city: null,
    country: null,
    remote: false,
    urgent: false,
    status: 'PUBLISHED',
    publishedAt: new Date('2021-01-01'),
    createdAt: new Date('2020-01-01'),
    updatedAt: new Date('2020-06-01'),
    ...overrides,
  };
}

describe('JobMapper.toDomain', () => {
  it('maps a full row including the salary range', () => {
    const job = JobMapper.toDomain(row());
    expect(job.id).toBe('job-1');
    expect(job.employerId).toBe('emp-1');
    expect(job.employmentType).toBe(EmploymentType.FULL_TIME);
    expect(job.salaryPeriod).toBe(SalaryPeriod.YEAR);
    expect(job.status).toBe(JobStatus.PUBLISHED);
    expect(job.salary?.min).toBe(100);
    expect(job.salary?.max).toBe(200);
    expect(job.salary?.currency).toBe('USD');
    expect(job.requirements).toEqual(['BLS']);
  });

  it('converts nullable columns to undefined', () => {
    const job = JobMapper.toDomain(row());
    expect(job.summary).toBeUndefined();
    expect(job.shift).toBeUndefined();
    expect(job.experience).toBeUndefined();
    expect(job.city).toBeUndefined();
    expect(job.country).toBeUndefined();
  });

  it('leaves salary undefined when bounds are null', () => {
    const job = JobMapper.toDomain(row({ salaryMin: null, salaryMax: null }));
    expect(job.salary).toBeUndefined();
  });
});

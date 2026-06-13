import { ApplicationStatus } from '../../domain/value-objects/application-status.vo';

import { JobApplicationMapper } from './job-application.mapper';

function row(overrides: Record<string, unknown> = {}): any {
  return {
    id: 'app-1',
    jobId: 'job-1',
    doctorId: 'doc-1',
    coverLetter: 'hello',
    status: 'SUBMITTED',
    createdAt: new Date('2020-01-01'),
    updatedAt: new Date('2020-06-01'),
    ...overrides,
  };
}

describe('JobApplicationMapper.toDomain', () => {
  it('maps every column to the domain entity', () => {
    const app = JobApplicationMapper.toDomain(row({ status: 'REVIEWING' }));
    expect(app.id).toBe('app-1');
    expect(app.jobId).toBe('job-1');
    expect(app.doctorId).toBe('doc-1');
    expect(app.coverLetter).toBe('hello');
    expect(app.status).toBe(ApplicationStatus.REVIEWING);
  });

  it('converts a null cover letter to undefined', () => {
    const app = JobApplicationMapper.toDomain(row({ coverLetter: null }));
    expect(app.coverLetter).toBeUndefined();
  });
});

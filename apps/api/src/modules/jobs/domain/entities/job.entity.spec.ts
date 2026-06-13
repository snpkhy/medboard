import { DomainException } from '../../../../shared/domain/domain.exception';
import { EmploymentType } from '../value-objects/employment-type.vo';
import { JobStatus } from '../value-objects/job-status.vo';

import { Job } from './job.entity';

function makeDraft() {
  return Job.draft({
    id: 'job-1',
    employerId: 'emp-1',
    title: 'ICU Nurse',
    description: 'Care for critically ill patients',
    specialization: 'Critical Care',
    employmentType: EmploymentType.FULL_TIME,
  });
}

describe('Job entity', () => {
  it('starts as a DRAFT with sensible defaults', () => {
    const job = makeDraft();
    expect(job.status).toBe(JobStatus.DRAFT);
    expect(job.requirements).toEqual([]);
    expect(job.benefits).toEqual([]);
    expect(job.remote).toBe(false);
    expect(job.publishedAt).toBeUndefined();
  });

  describe('publish()', () => {
    it('moves a draft to PUBLISHED and stamps publishedAt', () => {
      const job = makeDraft();
      job.publish();
      expect(job.status).toBe(JobStatus.PUBLISHED);
      expect(job.publishedAt).toBeInstanceOf(Date);
    });

    it('is idempotent when already published', () => {
      const job = makeDraft();
      job.publish();
      const firstStamp = job.publishedAt;
      expect(() => job.publish()).not.toThrow();
      expect(job.publishedAt).toBe(firstStamp);
    });

    it('refuses to publish an archived job', () => {
      const job = Job.restore('job-1', {
        employerId: 'emp-1',
        title: 't',
        description: 'd',
        specialization: 's',
        employmentType: EmploymentType.FULL_TIME,
        salaryPeriod: undefined as never,
        requirements: [],
        benefits: [],
        remote: false,
        urgent: false,
        status: JobStatus.ARCHIVED,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      expect(() => job.publish()).toThrow(DomainException);
    });
  });

  describe('close()', () => {
    it('closes a published job', () => {
      const job = makeDraft();
      job.publish();
      job.close();
      expect(job.status).toBe(JobStatus.CLOSED);
    });

    it('is idempotent when already closed', () => {
      const job = makeDraft();
      job.publish();
      job.close();
      expect(() => job.close()).not.toThrow();
      expect(job.status).toBe(JobStatus.CLOSED);
    });

    it('refuses to close a draft (only PUBLISHED can be closed)', () => {
      const job = makeDraft();
      expect(() => job.close()).toThrow(DomainException);
    });
  });
});

import { makeJob } from '../../../../../test/helpers/job.factory';
import { JobStatus } from '../../domain/value-objects/job-status.vo';
import { SalaryRange } from '../../domain/value-objects/salary-range.vo';

import { toJobSummary, toJobDetail, withEmployerNames } from './job.read-model';

describe('job read-model mappers', () => {
  describe('toJobSummary', () => {
    it('maps core fields and defaults currency to UAH without salary', () => {
      const job = makeJob({ id: 'j1', employerId: 'emp-1' });
      const summary = toJobSummary(job);
      expect(summary.id).toBe('j1');
      expect(summary.employerId).toBe('emp-1');
      expect(summary.salaryMin).toBeUndefined();
      expect(summary.salaryMax).toBeUndefined();
      expect(summary.currency).toBe('UAH');
    });

    it('exposes salary bounds and currency when present', () => {
      const job = makeJob({ salary: SalaryRange.create(100, 200, 'eur') });
      const summary = toJobSummary(job);
      expect(summary.salaryMin).toBe(100);
      expect(summary.salaryMax).toBe(200);
      expect(summary.currency).toBe('EUR');
    });
  });

  describe('toJobDetail', () => {
    it('extends the summary with detail-only fields', () => {
      const job = makeJob({ id: 'j1', status: JobStatus.PUBLISHED });
      const detail = toJobDetail(job);
      expect(detail.description).toBe('Care for patients');
      expect(detail.requirements).toEqual([]);
      expect(detail.benefits).toEqual([]);
      expect(detail.status).toBe(JobStatus.PUBLISHED);
      expect(detail.createdAt).toBeInstanceOf(Date);
    });
  });

  describe('withEmployerNames', () => {
    it('attaches matching names and null for missing ones', () => {
      const models = [
        { id: 'a', employerId: 'emp-1' } as any,
        { id: 'b', employerId: 'emp-2' } as any,
      ];
      const result = withEmployerNames(models, new Map([['emp-1', 'Acme']]));
      expect(result[0].employerName).toBe('Acme');
      expect(result[1].employerName).toBeNull();
    });

    it('does not mutate the input models', () => {
      const model = { id: 'a', employerId: 'emp-1' } as any;
      withEmployerNames([model], new Map([['emp-1', 'Acme']]));
      expect(model.employerName).toBeUndefined();
    });
  });
});

import { DomainException } from '../../../../shared/domain/domain.exception';
import { ApplicationStatus } from '../value-objects/application-status.vo';

import { JobApplication } from './job-application.entity';

function makeApp(status: ApplicationStatus = ApplicationStatus.SUBMITTED): JobApplication {
  return JobApplication.restore('app-1', {
    jobId: 'job-1',
    doctorId: 'doc-1',
    coverLetter: 'hello',
    status,
    createdAt: new Date('2020-01-01'),
    updatedAt: new Date('2020-01-01'),
  });
}

describe('JobApplication entity', () => {
  describe('create()', () => {
    it('starts in SUBMITTED with timestamps', () => {
      const app = JobApplication.create({ id: 'a', jobId: 'j', doctorId: 'd', coverLetter: 'c' });
      expect(app.status).toBe(ApplicationStatus.SUBMITTED);
      expect(app.jobId).toBe('j');
      expect(app.doctorId).toBe('d');
      expect(app.coverLetter).toBe('c');
      expect(app.createdAt).toBeInstanceOf(Date);
      expect(app.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('updateStatus()', () => {
    it('moves SUBMITTED -> REVIEWING and bumps updatedAt', () => {
      const app = makeApp(ApplicationStatus.SUBMITTED);
      const before = app.updatedAt;
      app.updateStatus(ApplicationStatus.REVIEWING);
      expect(app.status).toBe(ApplicationStatus.REVIEWING);
      expect(app.updatedAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
    });

    it('is a no-op when the status is unchanged', () => {
      const app = makeApp(ApplicationStatus.REVIEWING);
      expect(() => app.updateStatus(ApplicationStatus.REVIEWING)).not.toThrow();
      expect(app.status).toBe(ApplicationStatus.REVIEWING);
    });

    it('refuses to update a WITHDRAWN application', () => {
      const app = makeApp(ApplicationStatus.WITHDRAWN);
      expect(() => app.updateStatus(ApplicationStatus.REVIEWING)).toThrow(DomainException);
    });

    it('refuses to update a REJECTED application', () => {
      const app = makeApp(ApplicationStatus.REJECTED);
      expect(() => app.updateStatus(ApplicationStatus.INTERVIEW)).toThrow(DomainException);
    });

    it('refuses to update an application with an OFFER', () => {
      const app = makeApp(ApplicationStatus.OFFER);
      expect(() => app.updateStatus(ApplicationStatus.REJECTED)).toThrow(DomainException);
    });
  });

  describe('withdraw()', () => {
    it('withdraws a SUBMITTED application', () => {
      const app = makeApp(ApplicationStatus.SUBMITTED);
      app.withdraw();
      expect(app.status).toBe(ApplicationStatus.WITHDRAWN);
    });

    it('is idempotent when already WITHDRAWN', () => {
      const app = makeApp(ApplicationStatus.WITHDRAWN);
      expect(() => app.withdraw()).not.toThrow();
      expect(app.status).toBe(ApplicationStatus.WITHDRAWN);
    });

    it('refuses to withdraw a REJECTED application', () => {
      const app = makeApp(ApplicationStatus.REJECTED);
      expect(() => app.withdraw()).toThrow(DomainException);
    });

    it('refuses to withdraw an OFFER application', () => {
      const app = makeApp(ApplicationStatus.OFFER);
      expect(() => app.withdraw()).toThrow(DomainException);
    });
  });

  describe('reactivate()', () => {
    it('reactivates a WITHDRAWN application back to SUBMITTED', () => {
      const app = makeApp(ApplicationStatus.WITHDRAWN);
      app.reactivate('new letter');
      expect(app.status).toBe(ApplicationStatus.SUBMITTED);
      expect(app.coverLetter).toBe('new letter');
    });

    it('keeps the existing cover letter when none is provided', () => {
      const app = makeApp(ApplicationStatus.WITHDRAWN);
      app.reactivate();
      expect(app.coverLetter).toBe('hello');
    });

    it('refuses to reactivate a non-withdrawn application', () => {
      const app = makeApp(ApplicationStatus.SUBMITTED);
      expect(() => app.reactivate()).toThrow(DomainException);
    });
  });
});

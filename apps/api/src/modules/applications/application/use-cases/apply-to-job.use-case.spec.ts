import { BadRequestException, NotFoundException } from '@nestjs/common';

import { makeJob } from '../../../../../test/helpers/job.factory';
import { JobRepository } from '../../../jobs/domain/repositories/job.repository';
import { JobStatus } from '../../../jobs/domain/value-objects/job-status.vo';
import { JobApplication } from '../../domain/entities/job-application.entity';
import { JobApplicationRepository } from '../../domain/repositories/job-application.repository';
import { ApplicationStatus } from '../../domain/value-objects/application-status.vo';

import { ApplyToJobUseCase } from './apply-to-job.use-case';

function makeApp(status: ApplicationStatus): JobApplication {
  return JobApplication.restore('app-1', {
    jobId: 'job-1',
    doctorId: 'doc-1',
    coverLetter: 'old',
    status,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

describe('ApplyToJobUseCase', () => {
  let applications: jest.Mocked<JobApplicationRepository>;
  let jobs: jest.Mocked<JobRepository>;
  let useCase: ApplyToJobUseCase;

  beforeEach(() => {
    applications = {
      findById: jest.fn(),
      findByJobAndDoctor: jest.fn(),
      findByDoctorId: jest.fn(),
      findByJobId: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
    };
    jobs = {
      findById: jest.fn(),
      search: jest.fn(),
      count: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };
    useCase = new ApplyToJobUseCase(applications, jobs);
  });

  const input = { jobId: 'job-1', doctorId: 'doc-1', coverLetter: 'hi' };

  it('throws NotFound when the job does not exist', async () => {
    jobs.findById.mockResolvedValue(null);
    await expect(useCase.execute(input)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws BadRequest when the job is not PUBLISHED', async () => {
    jobs.findById.mockResolvedValue(makeJob({ status: JobStatus.DRAFT }));
    await expect(useCase.execute(input)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('throws BadRequest on a duplicate active application', async () => {
    jobs.findById.mockResolvedValue(makeJob({ status: JobStatus.PUBLISHED }));
    applications.findByJobAndDoctor.mockResolvedValue(makeApp(ApplicationStatus.SUBMITTED));
    await expect(useCase.execute(input)).rejects.toBeInstanceOf(BadRequestException);
    expect(applications.save).not.toHaveBeenCalled();
  });

  it('reactivates a previously withdrawn application', async () => {
    jobs.findById.mockResolvedValue(makeJob({ status: JobStatus.PUBLISHED }));
    const existing = makeApp(ApplicationStatus.WITHDRAWN);
    applications.findByJobAndDoctor.mockResolvedValue(existing);

    const result = await useCase.execute(input);

    expect(result).toEqual({ id: 'app-1' });
    expect(existing.status).toBe(ApplicationStatus.SUBMITTED);
    expect(existing.coverLetter).toBe('hi');
    expect(applications.save).toHaveBeenCalledWith(existing);
  });

  it('creates and saves a new application when none exists', async () => {
    jobs.findById.mockResolvedValue(makeJob({ status: JobStatus.PUBLISHED }));
    applications.findByJobAndDoctor.mockResolvedValue(null);

    const result = await useCase.execute(input);

    expect(result.id).toEqual(expect.any(String));
    expect(applications.save).toHaveBeenCalledTimes(1);
    const saved = applications.save.mock.calls[0][0] as JobApplication;
    expect(saved.status).toBe(ApplicationStatus.SUBMITTED);
  });

  it('maps a Prisma P2002 unique-violation to BadRequest', async () => {
    jobs.findById.mockResolvedValue(makeJob({ status: JobStatus.PUBLISHED }));
    applications.findByJobAndDoctor.mockResolvedValue(null);
    applications.save.mockRejectedValue(Object.assign(new Error('dup'), { code: 'P2002' }));

    await expect(useCase.execute(input)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('re-throws non-P2002 persistence errors', async () => {
    jobs.findById.mockResolvedValue(makeJob({ status: JobStatus.PUBLISHED }));
    applications.findByJobAndDoctor.mockResolvedValue(null);
    applications.save.mockRejectedValue(new Error('db down'));

    await expect(useCase.execute(input)).rejects.toThrow('db down');
  });
});

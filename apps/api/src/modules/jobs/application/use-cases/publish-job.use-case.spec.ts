import { ForbiddenException, NotFoundException } from '@nestjs/common';

import { makeJob } from '../../../../../test/helpers/job.factory';
import { JobRepository } from '../../domain/repositories/job.repository';
import { JobStatus } from '../../domain/value-objects/job-status.vo';

import { PublishJobUseCase } from './publish-job.use-case';

describe('PublishJobUseCase', () => {
  let jobs: jest.Mocked<JobRepository>;
  let useCase: PublishJobUseCase;

  beforeEach(() => {
    jobs = {
      findById: jest.fn(),
      search: jest.fn(),
      count: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
      delete: jest.fn(),
    };
    useCase = new PublishJobUseCase(jobs);
  });

  it('throws NotFound when the job does not exist', async () => {
    jobs.findById.mockResolvedValue(null);
    await expect(useCase.execute({ id: 'x', employerId: 'emp-1' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('throws Forbidden when the requester is not the owner', async () => {
    jobs.findById.mockResolvedValue(makeJob({ employerId: 'emp-1', status: JobStatus.DRAFT }));
    await expect(useCase.execute({ id: 'j1', employerId: 'someone-else' })).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(jobs.save).not.toHaveBeenCalled();
  });

  it('publishes and saves a draft owned by the requester', async () => {
    const job = makeJob({ id: 'j1', employerId: 'emp-1', status: JobStatus.DRAFT });
    jobs.findById.mockResolvedValue(job);

    const result = await useCase.execute({ id: 'j1', employerId: 'emp-1' });

    expect(result).toEqual({ id: 'j1' });
    expect(job.status).toBe(JobStatus.PUBLISHED);
    expect(jobs.save).toHaveBeenCalledWith(job);
  });
});

import { ForbiddenException, NotFoundException } from '@nestjs/common';

import { makeJob } from '../../../../../test/helpers/job.factory';
import { JobRepository } from '../../domain/repositories/job.repository';
import { JobStatus } from '../../domain/value-objects/job-status.vo';

import { CloseJobUseCase } from './close-job.use-case';

describe('CloseJobUseCase', () => {
  let jobs: jest.Mocked<JobRepository>;
  let useCase: CloseJobUseCase;

  beforeEach(() => {
    jobs = {
      findById: jest.fn(),
      search: jest.fn(),
      count: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
      delete: jest.fn(),
    };
    useCase = new CloseJobUseCase(jobs);
  });

  it('throws NotFound when the job does not exist', async () => {
    jobs.findById.mockResolvedValue(null);
    await expect(useCase.execute({ id: 'x', employerId: 'emp-1' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('throws Forbidden for a non-owner', async () => {
    jobs.findById.mockResolvedValue(makeJob({ employerId: 'emp-1', status: JobStatus.PUBLISHED }));
    await expect(useCase.execute({ id: 'j1', employerId: 'intruder' })).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('closes and saves a published job owned by the requester', async () => {
    const job = makeJob({ id: 'j1', employerId: 'emp-1', status: JobStatus.PUBLISHED });
    jobs.findById.mockResolvedValue(job);

    const result = await useCase.execute({ id: 'j1', employerId: 'emp-1' });

    expect(result).toEqual({ id: 'j1' });
    expect(job.status).toBe(JobStatus.CLOSED);
    expect(jobs.save).toHaveBeenCalledWith(job);
  });
});

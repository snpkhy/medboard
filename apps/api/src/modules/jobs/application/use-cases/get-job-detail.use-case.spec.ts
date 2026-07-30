import { NotFoundException } from '@nestjs/common';

import { makeJob } from '../../../../../test/helpers/job.factory';
import { JobRepository } from '../../domain/repositories/job.repository';
import { JobStatus } from '../../domain/value-objects/job-status.vo';
import { EmployerDirectoryReader } from '../ports/employer-directory.reader';

import { GetJobDetailUseCase } from './get-job-detail.use-case';

describe('GetJobDetailUseCase', () => {
  let jobs: jest.Mocked<JobRepository>;
  let employers: jest.Mocked<EmployerDirectoryReader>;
  let useCase: GetJobDetailUseCase;

  beforeEach(() => {
    jobs = {
      findById: jest.fn(),
      search: jest.fn(),
      count: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };
    employers = { getCompanyNames: jest.fn() };
    useCase = new GetJobDetailUseCase(jobs, employers);
  });

  it('returns an enriched detail for a PUBLISHED job', async () => {
    jobs.findById.mockResolvedValue(
      makeJob({ id: 'j1', employerId: 'emp-1', status: JobStatus.PUBLISHED }),
    );
    employers.getCompanyNames.mockResolvedValue(new Map([['emp-1', 'Acme']]));

    const result = await useCase.execute('j1');
    expect(result.id).toBe('j1');
    expect(result.employerName).toBe('Acme');
    expect(result.status).toBe(JobStatus.PUBLISHED);
  });

  it('throws NotFound when the job is missing', async () => {
    jobs.findById.mockResolvedValue(null);
    await expect(useCase.execute('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws NotFound when the job is not PUBLISHED', async () => {
    jobs.findById.mockResolvedValue(makeJob({ status: JobStatus.DRAFT }));
    await expect(useCase.execute('j1')).rejects.toBeInstanceOf(NotFoundException);
  });
});

import { ForbiddenException, NotFoundException } from '@nestjs/common';

import { makeJob } from '../../../../../test/helpers/job.factory';
import { JobRepository } from '../../../jobs/domain/repositories/job.repository';
import { JobApplicationRepository } from '../../domain/repositories/job-application.repository';

import { GetJobApplicationsUseCase } from './get-job-applications.use-case';

describe('GetJobApplicationsUseCase', () => {
  let applications: jest.Mocked<JobApplicationRepository>;
  let jobs: jest.Mocked<JobRepository>;
  let useCase: GetJobApplicationsUseCase;

  beforeEach(() => {
    applications = {
      findById: jest.fn(),
      findByJobAndDoctor: jest.fn(),
      findByDoctorId: jest.fn(),
      findByJobId: jest.fn().mockResolvedValue([]),
      save: jest.fn(),
    };
    jobs = {
      findById: jest.fn(),
      search: jest.fn(),
      count: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };
    useCase = new GetJobApplicationsUseCase(applications, jobs);
  });

  it('throws NotFound when the job does not exist', async () => {
    jobs.findById.mockResolvedValue(null);
    await expect(useCase.execute({ jobId: 'j1', employerId: 'emp-1' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('throws Forbidden when the employer does not own the job', async () => {
    jobs.findById.mockResolvedValue(makeJob({ employerId: 'owner' }));
    await expect(useCase.execute({ jobId: 'j1', employerId: 'intruder' })).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(applications.findByJobId).not.toHaveBeenCalled();
  });

  it('returns the applications for an owned job', async () => {
    jobs.findById.mockResolvedValue(makeJob({ employerId: 'emp-1' }));
    await useCase.execute({ jobId: 'j1', employerId: 'emp-1' });
    expect(applications.findByJobId).toHaveBeenCalledWith('j1');
  });
});

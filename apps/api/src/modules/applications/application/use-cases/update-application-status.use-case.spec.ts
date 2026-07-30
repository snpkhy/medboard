import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';

import { makeJob } from '../../../../../test/helpers/job.factory';
import { JobRepository } from '../../../jobs/domain/repositories/job.repository';
import { JobApplication } from '../../domain/entities/job-application.entity';
import { JobApplicationRepository } from '../../domain/repositories/job-application.repository';
import { ApplicationStatus } from '../../domain/value-objects/application-status.vo';

import { UpdateApplicationStatusUseCase } from './update-application-status.use-case';

function makeApp(status = ApplicationStatus.SUBMITTED): JobApplication {
  return JobApplication.restore('app-1', {
    jobId: 'job-1',
    doctorId: 'doc-1',
    status,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

describe('UpdateApplicationStatusUseCase', () => {
  let applications: jest.Mocked<JobApplicationRepository>;
  let jobs: jest.Mocked<JobRepository>;
  let useCase: UpdateApplicationStatusUseCase;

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
    useCase = new UpdateApplicationStatusUseCase(applications, jobs);
  });

  it.each([ApplicationStatus.WITHDRAWN, ApplicationStatus.SUBMITTED])(
    'rejects employer trying to set %s',
    async (status) => {
      await expect(
        useCase.execute({ id: 'app-1', employerId: 'emp-1', status }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(applications.findById).not.toHaveBeenCalled();
    },
  );

  it('throws NotFound when the application is missing', async () => {
    applications.findById.mockResolvedValue(null);
    await expect(
      useCase.execute({ id: 'app-1', employerId: 'emp-1', status: ApplicationStatus.REVIEWING }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws NotFound when the linked job is missing', async () => {
    applications.findById.mockResolvedValue(makeApp());
    jobs.findById.mockResolvedValue(null);
    await expect(
      useCase.execute({ id: 'app-1', employerId: 'emp-1', status: ApplicationStatus.REVIEWING }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws Forbidden when the employer does not own the job', async () => {
    applications.findById.mockResolvedValue(makeApp());
    jobs.findById.mockResolvedValue(makeJob({ employerId: 'someone-else' }));
    await expect(
      useCase.execute({ id: 'app-1', employerId: 'emp-1', status: ApplicationStatus.REVIEWING }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('updates and saves when the owning employer sets an allowed status', async () => {
    const app = makeApp();
    applications.findById.mockResolvedValue(app);
    jobs.findById.mockResolvedValue(makeJob({ employerId: 'emp-1' }));

    await useCase.execute({
      id: 'app-1',
      employerId: 'emp-1',
      status: ApplicationStatus.INTERVIEW,
    });

    expect(app.status).toBe(ApplicationStatus.INTERVIEW);
    expect(applications.save).toHaveBeenCalledWith(app);
  });
});

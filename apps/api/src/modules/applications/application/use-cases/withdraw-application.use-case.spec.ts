import { ForbiddenException, NotFoundException } from '@nestjs/common';

import { JobApplication } from '../../domain/entities/job-application.entity';
import { JobApplicationRepository } from '../../domain/repositories/job-application.repository';
import { ApplicationStatus } from '../../domain/value-objects/application-status.vo';

import { WithdrawApplicationUseCase } from './withdraw-application.use-case';

function makeApp(doctorId: string): JobApplication {
  return JobApplication.restore('app-1', {
    jobId: 'job-1',
    doctorId,
    status: ApplicationStatus.SUBMITTED,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

describe('WithdrawApplicationUseCase', () => {
  let applications: jest.Mocked<JobApplicationRepository>;
  let useCase: WithdrawApplicationUseCase;

  beforeEach(() => {
    applications = {
      findById: jest.fn(),
      findByJobAndDoctor: jest.fn(),
      findByDoctorId: jest.fn(),
      findByJobId: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
    };
    useCase = new WithdrawApplicationUseCase(applications);
  });

  it('throws NotFound when the application is missing', async () => {
    applications.findById.mockResolvedValue(null);
    await expect(useCase.execute({ id: 'x', doctorId: 'doc-1' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('throws Forbidden when the requester is not the owning doctor', async () => {
    applications.findById.mockResolvedValue(makeApp('doc-1'));
    await expect(useCase.execute({ id: 'app-1', doctorId: 'other' })).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(applications.save).not.toHaveBeenCalled();
  });

  it('withdraws and saves the doctor own application', async () => {
    const app = makeApp('doc-1');
    applications.findById.mockResolvedValue(app);

    await useCase.execute({ id: 'app-1', doctorId: 'doc-1' });

    expect(app.status).toBe(ApplicationStatus.WITHDRAWN);
    expect(applications.save).toHaveBeenCalledWith(app);
  });
});

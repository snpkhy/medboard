import { JobApplication } from '../../domain/entities/job-application.entity';
import { JobApplicationRepository } from '../../domain/repositories/job-application.repository';
import { ApplicationStatus } from '../../domain/value-objects/application-status.vo';

import { GetDoctorApplicationsUseCase } from './get-doctor-applications.use-case';

describe('GetDoctorApplicationsUseCase', () => {
  it('delegates to findByDoctorId and returns its result', async () => {
    const apps = [
      JobApplication.restore('a1', {
        jobId: 'j',
        doctorId: 'doc-1',
        status: ApplicationStatus.SUBMITTED,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ];
    const repo: jest.Mocked<JobApplicationRepository> = {
      findById: jest.fn(),
      findByJobAndDoctor: jest.fn(),
      findByDoctorId: jest.fn().mockResolvedValue(apps),
      findByJobId: jest.fn(),
      save: jest.fn(),
    };

    const result = await new GetDoctorApplicationsUseCase(repo).execute('doc-1');

    expect(repo.findByDoctorId).toHaveBeenCalledWith('doc-1');
    expect(result).toBe(apps);
  });
});

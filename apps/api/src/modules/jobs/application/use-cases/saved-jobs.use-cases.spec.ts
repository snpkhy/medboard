import { NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';
import { EmployerDirectoryReader } from '../ports/employer-directory.reader';

import {
  GetSavedJobIdsUseCase,
  GetSavedJobsUseCase,
  SaveJobUseCase,
  UnsaveJobUseCase,
} from './saved-jobs.use-cases';

describe('Saved jobs use-cases', () => {
  let prisma: {
    job: { findFirst: jest.Mock };
    savedJob: { upsert: jest.Mock; deleteMany: jest.Mock; findMany: jest.Mock };
  };

  beforeEach(() => {
    prisma = {
      job: { findFirst: jest.fn() },
      savedJob: { upsert: jest.fn(), deleteMany: jest.fn(), findMany: jest.fn() },
    };
  });

  describe('SaveJobUseCase', () => {
    it('saves a published job idempotently', async () => {
      prisma.job.findFirst.mockResolvedValue({ id: 'job-1' });
      const useCase = new SaveJobUseCase(prisma as unknown as PrismaService);

      await expect(useCase.execute('doc-1', 'job-1')).resolves.toBe('job-1');

      expect(prisma.savedJob.upsert).toHaveBeenCalledWith({
        where: { doctorId_jobId: { doctorId: 'doc-1', jobId: 'job-1' } },
        create: { doctorId: 'doc-1', jobId: 'job-1' },
        update: {},
      });
    });

    it('rejects saving an unpublished or missing job', async () => {
      prisma.job.findFirst.mockResolvedValue(null);
      const useCase = new SaveJobUseCase(prisma as unknown as PrismaService);

      await expect(useCase.execute('doc-1', 'draft-job')).rejects.toThrow(NotFoundException);
      expect(prisma.savedJob.upsert).not.toHaveBeenCalled();
    });
  });

  describe('UnsaveJobUseCase', () => {
    it('removes only the caller´s bookmark', async () => {
      const useCase = new UnsaveJobUseCase(prisma as unknown as PrismaService);

      await expect(useCase.execute('doc-1', 'job-1')).resolves.toBe('job-1');
      expect(prisma.savedJob.deleteMany).toHaveBeenCalledWith({
        where: { doctorId: 'doc-1', jobId: 'job-1' },
      });
    });
  });

  describe('GetSavedJobsUseCase', () => {
    it('returns saved jobs enriched with employer names', async () => {
      const row = {
        id: 'job-1',
        employerId: 'emp-1',
        title: 'ICU Nurse',
        description: 'desc',
        summary: null,
        specialization: 'ICU / Critical Care',
        employmentType: 'FULL_TIME',
        shift: null,
        experience: null,
        salaryMin: 100,
        salaryMax: 200,
        salaryPeriod: 'YEAR',
        currency: 'USD',
        requirements: [],
        benefits: [],
        city: null,
        country: null,
        remote: false,
        urgent: false,
        status: 'PUBLISHED',
        publishedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      prisma.savedJob.findMany.mockResolvedValue([{ job: row }]);
      const employers: jest.Mocked<EmployerDirectoryReader> = {
        getCompanyNames: jest.fn().mockResolvedValue(new Map([['emp-1', 'Acme Health']])),
      };
      const useCase = new GetSavedJobsUseCase(prisma as unknown as PrismaService, employers);

      const result = await useCase.execute('doc-1');

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('job-1');
      expect(result[0].employerName).toBe('Acme Health');
    });
  });

  describe('GetSavedJobIdsUseCase', () => {
    it('returns a flat list of job ids', async () => {
      prisma.savedJob.findMany.mockResolvedValue([{ jobId: 'a' }, { jobId: 'b' }]);
      const useCase = new GetSavedJobIdsUseCase(prisma as unknown as PrismaService);

      await expect(useCase.execute('doc-1')).resolves.toEqual(['a', 'b']);
    });
  });
});

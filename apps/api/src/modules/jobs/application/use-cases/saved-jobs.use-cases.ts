import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { JobStatus as PrismaJobStatus } from '@prisma/client';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';
import { JobMapper } from '../../infrastructure/persistence/job.mapper';
import {
  EMPLOYER_DIRECTORY_READER,
  EmployerDirectoryReader,
} from '../ports/employer-directory.reader';
import {
  JobSummaryReadModel,
  toJobSummary,
  withEmployerNames,
} from '../read-models/job.read-model';

@Injectable()
export class SaveJobUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(doctorId: string, jobId: string): Promise<string> {
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, status: PrismaJobStatus.PUBLISHED },
      select: { id: true },
    });
    if (!job) throw new NotFoundException('Job not found');

    await this.prisma.savedJob.upsert({
      where: { doctorId_jobId: { doctorId, jobId } },
      create: { doctorId, jobId },
      update: {},
    });
    return jobId;
  }
}

@Injectable()
export class UnsaveJobUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(doctorId: string, jobId: string): Promise<string> {
    await this.prisma.savedJob.deleteMany({ where: { doctorId, jobId } });
    return jobId;
  }
}

@Injectable()
export class GetSavedJobsUseCase {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(EMPLOYER_DIRECTORY_READER) private readonly employers: EmployerDirectoryReader,
  ) {}

  async execute(doctorId: string): Promise<JobSummaryReadModel[]> {
    const saved = await this.prisma.savedJob.findMany({
      where: { doctorId },
      include: { job: true },
      orderBy: { createdAt: 'desc' },
    });
    const jobs = saved.map((s) => JobMapper.toDomain(s.job));
    const names = await this.employers.getCompanyNames(jobs.map((j) => j.employerId));
    return withEmployerNames(jobs.map(toJobSummary), names);
  }
}

@Injectable()
export class GetSavedJobIdsUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(doctorId: string): Promise<string[]> {
    const rows = await this.prisma.savedJob.findMany({
      where: { doctorId },
      select: { jobId: true },
    });
    return rows.map((r) => r.jobId);
  }
}

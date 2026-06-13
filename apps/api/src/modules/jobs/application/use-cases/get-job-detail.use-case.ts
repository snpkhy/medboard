import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { UseCase } from '../../../../shared/application/use-case.interface';
import { JobStatus } from '../../domain/value-objects/job-status.vo';
import { JOB_REPOSITORY, JobRepository } from '../../domain/repositories/job.repository';
import {
  EMPLOYER_DIRECTORY_READER,
  EmployerDirectoryReader,
} from '../ports/employer-directory.reader';
import { JobDetailReadModel, toJobDetail, withEmployerNames } from '../read-models/job.read-model';

@Injectable()
export class GetJobDetailUseCase implements UseCase<string, JobDetailReadModel> {
  constructor(
    @Inject(JOB_REPOSITORY) private readonly jobs: JobRepository,
    @Inject(EMPLOYER_DIRECTORY_READER) private readonly employers: EmployerDirectoryReader,
  ) {}

  async execute(id: string): Promise<JobDetailReadModel> {
    const job = await this.jobs.findById(id);

    if (!job || job.status !== JobStatus.PUBLISHED) {
      throw new NotFoundException('Job not found');
    }

    const names = await this.employers.getCompanyNames([job.employerId]);
    return withEmployerNames([toJobDetail(job)], names)[0];
  }
}

import { Inject, Injectable } from '@nestjs/common';

import { UseCase } from '../../../../shared/application/use-case.interface';
import { JOB_REPOSITORY, JobRepository } from '../../domain/repositories/job.repository';
import {
  EMPLOYER_DIRECTORY_READER,
  EmployerDirectoryReader,
} from '../ports/employer-directory.reader';
import { JobDetailReadModel, toJobDetail, withEmployerNames } from '../read-models/job.read-model';

export interface GetMyJobsInput {
  employerId: string;
  limit?: number;
  offset?: number;
}

const MAX_LIMIT = 100;

@Injectable()
export class GetMyJobsUseCase implements UseCase<GetMyJobsInput, JobDetailReadModel[]> {
  constructor(
    @Inject(JOB_REPOSITORY) private readonly jobs: JobRepository,
    @Inject(EMPLOYER_DIRECTORY_READER) private readonly employers: EmployerDirectoryReader,
  ) {}

  async execute({ employerId, limit, offset }: GetMyJobsInput): Promise<JobDetailReadModel[]> {
    const list = await this.jobs.search({
      employerId,
      publishedOnly: false,
      limit: Math.min(Math.max(limit ?? MAX_LIMIT, 1), MAX_LIMIT),
      offset: Math.max(offset ?? 0, 0),
    });
    const names = await this.employers.getCompanyNames(list.map((job) => job.employerId));
    return withEmployerNames(list.map(toJobDetail), names);
  }
}

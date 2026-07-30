import { Inject, Injectable } from '@nestjs/common';

import { UseCase } from '../../../../shared/application/use-case.interface';
import {
  JOB_REPOSITORY,
  JobRepository,
  JobSearchCriteria,
} from '../../domain/repositories/job.repository';
import {
  EMPLOYER_DIRECTORY_READER,
  EmployerDirectoryReader,
} from '../ports/employer-directory.reader';
import {
  JobSummaryReadModel,
  toJobSummary,
  withEmployerNames,
} from '../read-models/job.read-model';

export interface JobSearchResult {
  items: JobSummaryReadModel[];
  total: number;
}

@Injectable()
export class SearchJobsUseCase implements UseCase<JobSearchCriteria, JobSearchResult> {
  constructor(
    @Inject(JOB_REPOSITORY) private readonly jobs: JobRepository,
    @Inject(EMPLOYER_DIRECTORY_READER) private readonly employers: EmployerDirectoryReader,
  ) {}

  async execute(criteria: JobSearchCriteria): Promise<JobSearchResult> {
    const published = { ...criteria, publishedOnly: true };
    const [list, total] = await Promise.all([
      this.jobs.search(published),
      this.jobs.count(published),
    ]);
    const names = await this.employers.getCompanyNames(list.map((job) => job.employerId));
    return { items: withEmployerNames(list.map(toJobSummary), names), total };
  }
}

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
import { JobSummaryReadModel, toJobSummary, withEmployerNames } from '../read-models/job.read-model';

@Injectable()
export class SearchJobsUseCase implements UseCase<JobSearchCriteria, JobSummaryReadModel[]> {
  constructor(
    @Inject(JOB_REPOSITORY) private readonly jobs: JobRepository,
    @Inject(EMPLOYER_DIRECTORY_READER) private readonly employers: EmployerDirectoryReader,
  ) {}

  async execute(criteria: JobSearchCriteria): Promise<JobSummaryReadModel[]> {
    const list = await this.jobs.search({ ...criteria, publishedOnly: true });
    const names = await this.employers.getCompanyNames(list.map((job) => job.employerId));
    return withEmployerNames(list.map(toJobSummary), names);
  }
}

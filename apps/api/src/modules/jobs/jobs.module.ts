import { Module } from '@nestjs/common';

import { EMPLOYER_DIRECTORY_READER } from './application/ports/employer-directory.reader';
import { CloseJobUseCase } from './application/use-cases/close-job.use-case';
import { CreateJobUseCase } from './application/use-cases/create-job.use-case';
import { GetJobDetailUseCase } from './application/use-cases/get-job-detail.use-case';
import { GetMyJobsUseCase } from './application/use-cases/get-my-jobs.use-case';
import { PublishJobUseCase } from './application/use-cases/publish-job.use-case';
import {
  GetSavedJobIdsUseCase,
  GetSavedJobsUseCase,
  SaveJobUseCase,
  UnsaveJobUseCase,
} from './application/use-cases/saved-jobs.use-cases';
import { SearchJobsUseCase } from './application/use-cases/search-jobs.use-case';
import { UpdateJobUseCase } from './application/use-cases/update-job.use-case';
import { JOB_REPOSITORY } from './domain/repositories/job.repository';
import { PrismaEmployerDirectoryReader } from './infrastructure/persistence/prisma-employer-directory.reader';
import { PrismaJobRepository } from './infrastructure/persistence/prisma-job.repository';
import { JobsResolver } from './presentation/graphql/jobs.resolver';
import { SavedJobsResolver } from './presentation/graphql/saved-jobs.resolver';

@Module({
  providers: [
    CreateJobUseCase,
    UpdateJobUseCase,
    SearchJobsUseCase,
    GetJobDetailUseCase,
    GetMyJobsUseCase,
    PublishJobUseCase,
    CloseJobUseCase,
    SaveJobUseCase,
    UnsaveJobUseCase,
    GetSavedJobsUseCase,
    GetSavedJobIdsUseCase,
    JobsResolver,
    SavedJobsResolver,
    { provide: JOB_REPOSITORY, useClass: PrismaJobRepository },
    { provide: EMPLOYER_DIRECTORY_READER, useClass: PrismaEmployerDirectoryReader },
  ],
  exports: [JOB_REPOSITORY],
})
export class JobsModule {}

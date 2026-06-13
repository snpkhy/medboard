import { Module } from '@nestjs/common';

import { CreateJobUseCase } from './application/use-cases/create-job.use-case';
import { GetJobDetailUseCase } from './application/use-cases/get-job-detail.use-case';
import { GetMyJobsUseCase } from './application/use-cases/get-my-jobs.use-case';
import { SearchJobsUseCase } from './application/use-cases/search-jobs.use-case';
import { PublishJobUseCase } from './application/use-cases/publish-job.use-case';
import { CloseJobUseCase } from './application/use-cases/close-job.use-case';
import { JOB_REPOSITORY } from './domain/repositories/job.repository';
import { EMPLOYER_DIRECTORY_READER } from './application/ports/employer-directory.reader';
import { PrismaJobRepository } from './infrastructure/persistence/prisma-job.repository';
import { PrismaEmployerDirectoryReader } from './infrastructure/persistence/prisma-employer-directory.reader';
import { JobsResolver } from './presentation/graphql/jobs.resolver';

@Module({
  providers: [
    CreateJobUseCase,
    SearchJobsUseCase,
    GetJobDetailUseCase,
    GetMyJobsUseCase,
    PublishJobUseCase,
    CloseJobUseCase,
    JobsResolver,
    { provide: JOB_REPOSITORY, useClass: PrismaJobRepository },
    { provide: EMPLOYER_DIRECTORY_READER, useClass: PrismaEmployerDirectoryReader },
  ],
  exports: [JOB_REPOSITORY],
})
export class JobsModule {}

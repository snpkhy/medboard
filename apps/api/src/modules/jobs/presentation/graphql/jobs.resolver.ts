import { Args, ID, Mutation, Parent, Query, ResolveField, Resolver, Int } from '@nestjs/graphql';
import { Inject, NotFoundException } from '@nestjs/common';

import { Public } from '../../../auth/presentation/decorators/public.decorator';
import { Roles } from '../../../auth/presentation/decorators/roles.decorator';
import { CurrentUser } from '../../../auth/presentation/decorators/current-user.decorator';
import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';
import { CreateJobUseCase } from '../../application/use-cases/create-job.use-case';
import { GetJobDetailUseCase } from '../../application/use-cases/get-job-detail.use-case';
import { SearchJobsUseCase } from '../../application/use-cases/search-jobs.use-case';
import { JOB_REPOSITORY, JobRepository } from '../../domain/repositories/job.repository';
import { toJobDetail } from '../../application/read-models/job.read-model';
import { CreateJobInputType } from './create-job.input';
import { JobDetailType, JobType } from './job.type';
import { JobFilterInput } from './job-filter.input';
import { assertJobOwner } from '../../application/guards/assert-job-owner';

async function resolveEmployerName(
  prisma: PrismaService,
  employerId?: string,
): Promise<string | null> {
  if (!employerId) return null;
  const profile = await prisma.employerProfile.findUnique({
    where: { userId: employerId },
    select: { companyName: true },
  });
  return profile?.companyName ?? null;
}

// JobDetailType extends JobType in TS, but in code-first SDL they are separate
// object types — each needs its own field resolver.
@Resolver(() => JobDetailType)
export class JobDetailFieldsResolver {
  constructor(private readonly prisma: PrismaService) {}

  @ResolveField(() => String, { name: 'employerName', nullable: true })
  employerName(@Parent() job: { employerId?: string }): Promise<string | null> {
    return resolveEmployerName(this.prisma, job.employerId);
  }
}

@Resolver(() => JobType)
export class JobsResolver {
  constructor(
    private readonly searchJobs: SearchJobsUseCase,
    private readonly getJobDetail: GetJobDetailUseCase,
    private readonly createJobUseCase: CreateJobUseCase,
    @Inject(JOB_REPOSITORY)
    private readonly jobRepository: JobRepository,
    private readonly prisma: PrismaService,
  ) {}

  /** Company name from the employer's profile — read models only carry employerId. */
  @ResolveField(() => String, { name: 'employerName', nullable: true })
  employerName(@Parent() job: { employerId?: string }): Promise<string | null> {
    return resolveEmployerName(this.prisma, job.employerId);
  }

  // Public browsing — the global SupabaseAuthGuard blocks everything not
  // marked @Public.
  @Public()
  @Query(() => [JobType], { name: 'jobs' })
  jobs(
    @Args('filter', { type: () => JobFilterInput, nullable: true })
    filter?: JobFilterInput,
  ): Promise<JobType[]> {
    return this.searchJobs.execute(filter ?? {});
  }

  @Public()
  @Query(() => JobDetailType, { name: 'job' })
  job(@Args('id', { type: () => ID }) id: string): Promise<JobDetailType> {
    return this.getJobDetail.execute(id);
  }

  @Query(() => [JobDetailType], { name: 'myJobs' })
  @Roles('EMPLOYER')
  async myJobs(
    @CurrentUser() user: { id: string },
    @Args('limit', { type: () => Int, nullable: true }) limit?: number,
    @Args('offset', { type: () => Int, nullable: true }) offset?: number,
  ): Promise<JobDetailType[]> {
    const list = await this.jobRepository.search({
      employerId: user.id,
      publishedOnly: false,
      limit: Math.min(Math.max(limit ?? 100, 1), 100),
      offset,
    });
    return list.map(toJobDetail);
  }

  @Mutation(() => ID, { name: 'createJob' })
  @Roles('EMPLOYER')
  async createJob(
    @CurrentUser() user: { id: string },
    @Args('input') input: CreateJobInputType,
  ): Promise<string> {
    const { id } = await this.createJobUseCase.execute({
      ...input,
      employerId: user.id,
    });
    return id;
  }

  @Mutation(() => ID, { name: 'publishJob' })
  @Roles('EMPLOYER')
  async publishJob(
    @CurrentUser() user: { id: string },
    @Args('id', { type: () => ID }) id: string,
  ): Promise<string> {
    const job = await this.jobRepository.findById(id);
    if (!job) throw new NotFoundException('Job not found');
    assertJobOwner(job, user.id);
    job.publish();
    await this.jobRepository.save(job);
    return job.id;
  }

  @Mutation(() => ID, { name: 'closeJob' })
  @Roles('EMPLOYER')
  async closeJob(
    @CurrentUser() user: { id: string },
    @Args('id', { type: () => ID }) id: string,
  ): Promise<string> {
    const job = await this.jobRepository.findById(id);
    if (!job) throw new NotFoundException('Job not found');
    assertJobOwner(job, user.id);
    job.close();
    await this.jobRepository.save(job);
    return job.id;
  }
}


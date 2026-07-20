import { Args, ID, Mutation, Query, Resolver, Int } from '@nestjs/graphql';

import { CurrentUser } from '../../../auth/presentation/decorators/current-user.decorator';
import { Public } from '../../../auth/presentation/decorators/public.decorator';
import { Roles } from '../../../auth/presentation/decorators/roles.decorator';
import { CloseJobUseCase } from '../../application/use-cases/close-job.use-case';
import { CreateJobUseCase } from '../../application/use-cases/create-job.use-case';
import { GetJobDetailUseCase } from '../../application/use-cases/get-job-detail.use-case';
import { GetMyJobsUseCase } from '../../application/use-cases/get-my-jobs.use-case';
import { PublishJobUseCase } from '../../application/use-cases/publish-job.use-case';
import { SearchJobsUseCase } from '../../application/use-cases/search-jobs.use-case';
import { UpdateJobUseCase } from '../../application/use-cases/update-job.use-case';

import { CreateJobInputType } from './create-job.input';
import { JobFilterInput } from './job-filter.input';
import { JobDetailType, JobType, JobsPageType } from './job.type';
import { UpdateJobInputType } from './update-job.input';

@Resolver(() => JobType)
export class JobsResolver {
  constructor(
    private readonly searchJobs: SearchJobsUseCase,
    private readonly getJobDetail: GetJobDetailUseCase,
    private readonly getMyJobs: GetMyJobsUseCase,
    private readonly createJobUseCase: CreateJobUseCase,
    private readonly updateJobUseCase: UpdateJobUseCase,
    private readonly publishJobUseCase: PublishJobUseCase,
    private readonly closeJobUseCase: CloseJobUseCase,
  ) {}

  @Public()
  @Query(() => JobsPageType, { name: 'jobs' })
  jobs(
    @Args('filter', { type: () => JobFilterInput, nullable: true })
    filter?: JobFilterInput,
  ): Promise<JobsPageType> {
    return this.searchJobs.execute(filter ?? {});
  }

  @Public()
  @Query(() => JobDetailType, { name: 'job' })
  job(@Args('id', { type: () => ID }) id: string): Promise<JobDetailType> {
    return this.getJobDetail.execute(id);
  }

  @Query(() => [JobDetailType], { name: 'myJobs' })
  @Roles('EMPLOYER')
  myJobs(
    @CurrentUser() user: { id: string },
    @Args('limit', { type: () => Int, nullable: true }) limit?: number,
    @Args('offset', { type: () => Int, nullable: true }) offset?: number,
  ): Promise<JobDetailType[]> {
    return this.getMyJobs.execute({ employerId: user.id, limit, offset });
  }

  @Mutation(() => ID, { name: 'createJob' })
  @Roles('EMPLOYER')
  async createJob(
    @CurrentUser() user: { id: string },
    @Args('input') input: CreateJobInputType,
  ): Promise<string> {
    const { id } = await this.createJobUseCase.execute({ ...input, employerId: user.id });
    return id;
  }

  @Mutation(() => ID, { name: 'updateJob' })
  @Roles('EMPLOYER')
  async updateJob(
    @CurrentUser() user: { id: string },
    @Args('input') input: UpdateJobInputType,
  ): Promise<string> {
    const { id } = await this.updateJobUseCase.execute({ ...input, employerId: user.id });
    return id;
  }

  @Mutation(() => ID, { name: 'publishJob' })
  @Roles('EMPLOYER')
  async publishJob(
    @CurrentUser() user: { id: string },
    @Args('id', { type: () => ID }) id: string,
  ): Promise<string> {
    const result = await this.publishJobUseCase.execute({ id, employerId: user.id });
    return result.id;
  }

  @Mutation(() => ID, { name: 'closeJob' })
  @Roles('EMPLOYER')
  async closeJob(
    @CurrentUser() user: { id: string },
    @Args('id', { type: () => ID }) id: string,
  ): Promise<string> {
    const result = await this.closeJobUseCase.execute({ id, employerId: user.id });
    return result.id;
  }
}

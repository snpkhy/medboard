import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';

import { CurrentUser } from '../../../auth/presentation/decorators/current-user.decorator';
import { Roles } from '../../../auth/presentation/decorators/roles.decorator';
import {
  GetSavedJobIdsUseCase,
  GetSavedJobsUseCase,
  SaveJobUseCase,
  UnsaveJobUseCase,
} from '../../application/use-cases/saved-jobs.use-cases';

import { JobType } from './job.type';

@Resolver()
export class SavedJobsResolver {
  constructor(
    private readonly saveJobUseCase: SaveJobUseCase,
    private readonly unsaveJobUseCase: UnsaveJobUseCase,
    private readonly getSavedJobsUseCase: GetSavedJobsUseCase,
    private readonly getSavedJobIdsUseCase: GetSavedJobIdsUseCase,
  ) {}

  @Query(() => [JobType], { name: 'savedJobs' })
  @Roles('DOCTOR')
  savedJobs(@CurrentUser() user: { id: string }): Promise<JobType[]> {
    return this.getSavedJobsUseCase.execute(user.id);
  }

  @Query(() => [ID], { name: 'savedJobIds' })
  @Roles('DOCTOR')
  savedJobIds(@CurrentUser() user: { id: string }): Promise<string[]> {
    return this.getSavedJobIdsUseCase.execute(user.id);
  }

  @Mutation(() => ID, { name: 'saveJob' })
  @Roles('DOCTOR')
  saveJob(
    @CurrentUser() user: { id: string },
    @Args('jobId', { type: () => ID }) jobId: string,
  ): Promise<string> {
    return this.saveJobUseCase.execute(user.id, jobId);
  }

  @Mutation(() => ID, { name: 'unsaveJob' })
  @Roles('DOCTOR')
  unsaveJob(
    @CurrentUser() user: { id: string },
    @Args('jobId', { type: () => ID }) jobId: string,
  ): Promise<string> {
    return this.unsaveJobUseCase.execute(user.id, jobId);
  }
}

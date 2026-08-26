import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';

import { CurrentUser } from '../../../auth/presentation/decorators/current-user.decorator';
import { Roles } from '../../../auth/presentation/decorators/roles.decorator';
import { DeleteAccountUseCase } from '../../application/use-cases/delete-account.use-case';
import { DeleteAvatarUseCase } from '../../application/use-cases/delete-avatar.use-case';
import { GetUserUseCase } from '../../application/use-cases/get-user.use-case';
import { SearchDoctorsUseCase } from '../../application/use-cases/search-doctors.use-case';
import { UpdateAvatarUseCase } from '../../application/use-cases/update-avatar.use-case';
import { UpdateDoctorProfileUseCase } from '../../application/use-cases/update-doctor-profile.use-case';
import { UpdateEmployerProfileUseCase } from '../../application/use-cases/update-employer-profile.use-case';

import { DoctorProfileType } from './doctor-profile.type';
import { DoctorSearchResultType } from './doctor-search-result.type';
import { DoctorSearchInput } from './doctor-search.input';
import { EmployerProfileType } from './employer-profile.type';
import { UpdateAvatarInput } from './update-avatar.input';
import { UpdateDoctorProfileInput } from './update-doctor-profile.input';
import { UpdateEmployerProfileInput } from './update-employer-profile.input';
import { UserType } from './user.type';

@Resolver(() => UserType)
export class UsersResolver {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly updateDoctorProfileUseCase: UpdateDoctorProfileUseCase,
    private readonly updateEmployerProfileUseCase: UpdateEmployerProfileUseCase,
    private readonly updateAvatarUseCase: UpdateAvatarUseCase,
    private readonly deleteAvatarUseCase: DeleteAvatarUseCase,
    private readonly searchDoctorsUseCase: SearchDoctorsUseCase,
    private readonly deleteAccountUseCase: DeleteAccountUseCase,
  ) {}

  @Query(() => DoctorSearchResultType, { name: 'searchDoctors' })
  @Roles('EMPLOYER')
  async searchDoctors(
    @Args('filter', { nullable: true }) filter?: DoctorSearchInput,
  ): Promise<DoctorSearchResultType> {
    return this.searchDoctorsUseCase.execute(filter ?? {});
  }

  @Query(() => UserType, { name: 'me' })
  async me(@CurrentUser() user: { id: string }): Promise<UserType> {
    return this.getUserUseCase.execute(user.id);
  }

  @ResolveField(() => DoctorProfileType, { nullable: true })
  doctorProfile(@Parent() user: UserType & { doctorProfile?: DoctorProfileType | null }) {
    return user.doctorProfile || undefined;
  }

  @ResolveField(() => EmployerProfileType, { nullable: true })
  employerProfile(@Parent() user: UserType & { employerProfile?: EmployerProfileType | null }) {
    return user.employerProfile || undefined;
  }

  @Mutation(() => DoctorProfileType, { name: 'updateDoctorProfile' })
  @Roles('DOCTOR')
  async updateDoctorProfile(
    @CurrentUser() user: { id: string },
    @Args('input') input: UpdateDoctorProfileInput,
  ): Promise<DoctorProfileType> {
    return this.updateDoctorProfileUseCase.execute(user.id, input);
  }

  @Mutation(() => EmployerProfileType, { name: 'updateEmployerProfile' })
  @Roles('EMPLOYER')
  async updateEmployerProfile(
    @CurrentUser() user: { id: string },
    @Args('input') input: UpdateEmployerProfileInput,
  ): Promise<EmployerProfileType> {
    return this.updateEmployerProfileUseCase.execute(user.id, input);
  }

  @Mutation(() => UserType, { name: 'updateAvatar' })
  @Roles('DOCTOR', 'EMPLOYER', 'ADMIN')
  async updateAvatar(
    @CurrentUser() user: { id: string },
    @Args('input') input: UpdateAvatarInput,
  ): Promise<UserType> {
    await this.updateAvatarUseCase.execute(user.id, input);
    return this.getUserUseCase.execute(user.id);
  }

  @Mutation(() => UserType, { name: 'deleteAvatar' })
  @Roles('DOCTOR', 'EMPLOYER', 'ADMIN')
  async deleteAvatar(@CurrentUser() user: { id: string }): Promise<UserType> {
    await this.deleteAvatarUseCase.execute(user.id);
    return this.getUserUseCase.execute(user.id);
  }

  @Mutation(() => Boolean, { name: 'deleteAccount' })
  @Roles('DOCTOR', 'EMPLOYER', 'ADMIN')
  async deleteAccount(@CurrentUser() user: { id: string }): Promise<boolean> {
    return this.deleteAccountUseCase.execute(user.id);
  }
}

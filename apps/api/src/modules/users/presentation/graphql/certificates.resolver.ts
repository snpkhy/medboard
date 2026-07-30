import { Inject, UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { Throttle } from '@nestjs/throttler';

import { GqlUserThrottlerGuard } from '../../../../shared/presentation/gql-user-throttler.guard';
import { CurrentUser } from '../../../auth/presentation/decorators/current-user.decorator';
import { Roles } from '../../../auth/presentation/decorators/roles.decorator';
import {
  CERTIFICATE_STORAGE,
  CertificateStorage,
} from '../../application/ports/certificate-storage';
import { AddCertificateUseCase } from '../../application/use-cases/add-certificate.use-case';
import { DeleteCertificateUseCase } from '../../application/use-cases/delete-certificate.use-case';
import { GetCertificatesUseCase } from '../../application/use-cases/get-certificates.use-case';
import { GetDoctorPublicProfileUseCase } from '../../application/use-cases/get-doctor-public-profile.use-case';

import { AddCertificateInput } from './add-certificate.input';
import { CertificateType } from './certificate.type';
import { DoctorProfileType } from './doctor-profile.type';
import { DoctorPublicProfileType } from './doctor-public-profile.type';

const SIGNED_URL_TTL_SECONDS = 60 * 60;

@Resolver(() => DoctorProfileType)
export class DoctorProfileCertificatesResolver {
  constructor(private readonly getCertificates: GetCertificatesUseCase) {}

  @ResolveField(() => [CertificateType])
  certificates(@Parent() profile: { id: string }): Promise<CertificateType[]> {
    return this.getCertificates.execute(profile.id) as Promise<CertificateType[]>;
  }
}

@Resolver(() => CertificateType)
export class CertificatesResolver {
  constructor(
    private readonly addCertificateUseCase: AddCertificateUseCase,
    private readonly deleteCertificateUseCase: DeleteCertificateUseCase,
    private readonly getDoctorPublicProfileUseCase: GetDoctorPublicProfileUseCase,
    @Inject(CERTIFICATE_STORAGE) private readonly storage: CertificateStorage,
  ) {}

  /**
   * Mints a short-lived signed link for a certificate already present in the
   * response. Reaching a certificate is the authorization boundary: a doctor sees
   * their own via `me`, and an employer only through `doctorPublicProfile`, which
   * requires an application to one of their jobs.
   */
  @ResolveField(() => String, { name: 'fileUrl' })
  fileUrl(@Parent() certificate: { filePath: string }): Promise<string> {
    return this.storage.createSignedUrl(certificate.filePath, SIGNED_URL_TTL_SECONDS);
  }

  @Query(() => DoctorPublicProfileType, { name: 'doctorPublicProfile' })
  @Roles('EMPLOYER')
  doctorPublicProfile(
    @CurrentUser() employer: { id: string },
    @Args('userId', { type: () => ID }) userId: string,
  ): Promise<DoctorPublicProfileType> {
    return this.getDoctorPublicProfileUseCase.execute({
      doctorUserId: userId,
      employerUserId: employer.id,
    }) as Promise<DoctorPublicProfileType>;
  }

  // Each call carries a base64 file (up to 10 MB decoded) and writes to Supabase
  // Storage, whose free tier allows 1 GB in total — the most expensive thing an
  // authenticated user can do repeatedly.
  @Mutation(() => CertificateType, { name: 'addCertificate' })
  @Roles('DOCTOR')
  @UseGuards(GqlUserThrottlerGuard)
  @Throttle({ uploads: { ttl: 60 * 60 * 1000, limit: 20 } })
  addCertificate(
    @CurrentUser() user: { id: string },
    @Args('input') input: AddCertificateInput,
  ): Promise<CertificateType> {
    return this.addCertificateUseCase.execute({
      userId: user.id,
      ...input,
    }) as Promise<CertificateType>;
  }

  @Mutation(() => ID, { name: 'deleteCertificate' })
  @Roles('DOCTOR')
  deleteCertificate(
    @CurrentUser() user: { id: string },
    @Args('id', { type: () => ID }) id: string,
  ): Promise<string> {
    return this.deleteCertificateUseCase.execute({ userId: user.id, certificateId: id });
  }
}

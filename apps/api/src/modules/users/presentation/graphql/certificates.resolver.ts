import { Inject } from '@nestjs/common';
import { Args, ID, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';
import { CurrentUser } from '../../../auth/presentation/decorators/current-user.decorator';
import { Roles } from '../../../auth/presentation/decorators/roles.decorator';
import { CERTIFICATE_STORAGE, CertificateStorage } from '../../application/ports/certificate-storage';
import { AddCertificateUseCase } from '../../application/use-cases/add-certificate.use-case';
import { DeleteCertificateUseCase } from '../../application/use-cases/delete-certificate.use-case';
import { GetDoctorPublicProfileUseCase } from '../../application/use-cases/get-doctor-public-profile.use-case';

import { AddCertificateInput } from './add-certificate.input';
import { CertificateType } from './certificate.type';
import { DoctorProfileType } from './doctor-profile.type';
import { DoctorPublicProfileType } from './doctor-public-profile.type';

const SIGNED_URL_TTL_SECONDS = 60 * 60;

@Resolver(() => DoctorProfileType)
export class DoctorProfileCertificatesResolver {
  constructor(private readonly prisma: PrismaService) {}

  @ResolveField(() => [CertificateType])
  certificates(@Parent() profile: { id: string }): Promise<CertificateType[]> {
    return this.prisma.certificate.findMany({
      where: { doctorProfileId: profile.id },
      orderBy: { createdAt: 'desc' },
    }) as Promise<CertificateType[]>;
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

  /** Any authenticated viewer of a certificate gets a short-lived signed link. */
  @ResolveField(() => String, { name: 'fileUrl' })
  fileUrl(@Parent() certificate: { filePath: string }): Promise<string> {
    return this.storage.createSignedUrl(certificate.filePath, SIGNED_URL_TTL_SECONDS);
  }

  @Query(() => DoctorPublicProfileType, { name: 'doctorPublicProfile' })
  @Roles('EMPLOYER')
  doctorPublicProfile(
    @Args('userId', { type: () => ID }) userId: string,
  ): Promise<DoctorPublicProfileType> {
    return this.getDoctorPublicProfileUseCase.execute(userId);
  }

  @Mutation(() => CertificateType, { name: 'addCertificate' })
  @Roles('DOCTOR')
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

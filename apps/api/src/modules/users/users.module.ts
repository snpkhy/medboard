import { Module } from '@nestjs/common';

import { AVATAR_STORAGE } from './application/ports/avatar-storage';
import { CERTIFICATE_STORAGE } from './application/ports/certificate-storage';
import { AUTH_ADMIN_PORT } from './application/ports/auth-admin.port';
import { AddCertificateUseCase } from './application/use-cases/add-certificate.use-case';
import { DeleteAccountUseCase } from './application/use-cases/delete-account.use-case';
import { DeleteAvatarUseCase } from './application/use-cases/delete-avatar.use-case';
import { DeleteCertificateUseCase } from './application/use-cases/delete-certificate.use-case';
import { GetCertificatesUseCase } from './application/use-cases/get-certificates.use-case';
import { GetDoctorPublicProfileUseCase } from './application/use-cases/get-doctor-public-profile.use-case';
import { GetUserUseCase } from './application/use-cases/get-user.use-case';
import { RegisterUserUseCase } from './application/use-cases/register-user.use-case';
import { SearchDoctorsUseCase } from './application/use-cases/search-doctors.use-case';
import { UpdateAvatarUseCase } from './application/use-cases/update-avatar.use-case';
import { UpdateDoctorProfileUseCase } from './application/use-cases/update-doctor-profile.use-case';
import { UpdateEmployerProfileUseCase } from './application/use-cases/update-employer-profile.use-case';
import { USER_REPOSITORY } from './domain/repositories/user.repository';
import { SupabaseAuthAdminService } from './infrastructure/auth/supabase-auth-admin.service';
import { PrismaUserRepository } from './infrastructure/persistence/prisma-user.repository';
import { SupabaseAvatarStorage } from './infrastructure/storage/supabase-avatar.storage';
import { SupabaseCertificateStorage } from './infrastructure/storage/supabase-certificate.storage';
import {
  CertificatesResolver,
  DoctorProfileCertificatesResolver,
} from './presentation/graphql/certificates.resolver';
import { UsersResolver } from './presentation/graphql/users.resolver';

@Module({
  providers: [
    RegisterUserUseCase,
    GetUserUseCase,
    UpdateDoctorProfileUseCase,
    UpdateEmployerProfileUseCase,
    UpdateAvatarUseCase,
    DeleteAvatarUseCase,
    AddCertificateUseCase,
    DeleteCertificateUseCase,
    GetCertificatesUseCase,
    GetDoctorPublicProfileUseCase,
    SearchDoctorsUseCase,
    DeleteAccountUseCase,
    UsersResolver,
    CertificatesResolver,
    DoctorProfileCertificatesResolver,
    { provide: USER_REPOSITORY, useClass: PrismaUserRepository },
    { provide: CERTIFICATE_STORAGE, useClass: SupabaseCertificateStorage },
    { provide: AVATAR_STORAGE, useClass: SupabaseAvatarStorage },
    { provide: AUTH_ADMIN_PORT, useClass: SupabaseAuthAdminService },
  ],
  exports: [USER_REPOSITORY, RegisterUserUseCase],
})
export class UsersModule {}

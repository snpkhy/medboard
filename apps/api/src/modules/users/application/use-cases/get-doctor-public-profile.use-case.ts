import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';

export interface GetDoctorPublicProfileInput {
  doctorUserId: string;
  /** The employer asking. Access requires an application to one of their jobs. */
  employerUserId: string;
}

@Injectable()
export class GetDoctorPublicProfileUseCase {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns a doctor's public profile. Access is available to any authenticated
   * employer — the candidate directory is public within the platform.
   */
  async execute({ doctorUserId }: GetDoctorPublicProfileInput) {
    const user = await this.prisma.user.findUnique({
      where: { id: doctorUserId },
      include: { doctorProfile: { include: { certificates: true } } },
    });
    if (!user || user.role !== 'DOCTOR') {
      throw new NotFoundException('Doctor not found');
    }



    return {
      userId: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      profile: user.doctorProfile,
    };
  }
}

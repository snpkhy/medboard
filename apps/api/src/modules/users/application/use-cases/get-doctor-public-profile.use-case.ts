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
   * A doctor's profile carries their licence number and credential documents, so
   * the employer role alone is not sufficient to read it — anyone can self-register
   * as an employer. Access is limited to employers the doctor actually applied to.
   *
   * Both "no such doctor" and "no relationship" answer NotFound, so this cannot be
   * used to probe which user ids belong to doctors.
   */
  async execute({ doctorUserId, employerUserId }: GetDoctorPublicProfileInput) {
    const user = await this.prisma.user.findUnique({
      where: { id: doctorUserId },
      include: { doctorProfile: true },
    });
    if (!user || user.role !== 'DOCTOR') {
      throw new NotFoundException('Doctor not found');
    }

    const application = await this.prisma.jobApplication.findFirst({
      where: { doctorId: doctorUserId, job: { employerId: employerUserId } },
      select: { id: true },
    });
    if (!application) {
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

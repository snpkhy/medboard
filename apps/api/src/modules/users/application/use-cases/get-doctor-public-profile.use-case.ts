import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';

@Injectable()
export class GetDoctorPublicProfileUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { doctorProfile: true },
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

import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';

export interface UpdateDoctorProfileCommand {
  specialization?: string;
  yearsOfExp?: number;
  bio?: string | null;
  licenseNumber?: string | null;
  city?: string | null;
  country?: string | null;
}

@Injectable()
export class UpdateDoctorProfileUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: string, command: UpdateDoctorProfileCommand) {
    const updateData: Prisma.DoctorProfileUpdateInput = Object.fromEntries(
      Object.entries(command).filter(([, value]) => value !== undefined),
    );

    const createData: Prisma.DoctorProfileCreateInput = {
      user: { connect: { id: userId } },
      specialization: command.specialization || '',
      yearsOfExp: command.yearsOfExp || 0,
      bio: command.bio,
      licenseNumber: command.licenseNumber,
      city: command.city,
      country: command.country,
    };

    return this.prisma.doctorProfile.upsert({
      where: { userId },
      update: updateData,
      create: createData,
    });
  }
}

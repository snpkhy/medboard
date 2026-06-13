import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';

export interface UpdateEmployerProfileCommand {
  companyName?: string;
  website?: string | null;
  description?: string | null;
  city?: string | null;
  country?: string | null;
}

@Injectable()
export class UpdateEmployerProfileUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: string, command: UpdateEmployerProfileCommand) {
    const normalizedCompanyName = command.companyName?.trim();
    const updateData: Prisma.EmployerProfileUpdateInput = Object.fromEntries(
      Object.entries({ ...command, companyName: normalizedCompanyName }).filter(
        ([, value]) => value !== undefined,
      ),
    );

    const createData: Prisma.EmployerProfileCreateInput = {
      user: { connect: { id: userId } },
      companyName: normalizedCompanyName || '',
      website: command.website,
      description: command.description,
      city: command.city,
      country: command.country,
    };

    return this.prisma.employerProfile.upsert({
      where: { userId },
      update: updateData,
      create: createData,
    });
  }
}

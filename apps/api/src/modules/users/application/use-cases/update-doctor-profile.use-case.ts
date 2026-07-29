import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { EmploymentType } from '../../../../shared/domain/value-objects/employment-type.vo';
import { SalaryPeriod } from '../../../../shared/domain/value-objects/salary-period.vo';
import { Shift } from '../../../../shared/domain/value-objects/shift.vo';
import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';

export interface UpdateDoctorProfileCommand {
  specialization?: string;
  yearsOfExp?: number;
  bio?: string | null;
  licenseNumber?: string | null;
  city?: string | null;
  country?: string | null;
  employmentPreferences?: EmploymentType[];
  shiftPreferences?: Shift[];
  openToRemote?: boolean;
  openToRelocation?: boolean;
  desiredSalaryMin?: number | null;
  desiredSalaryMax?: number | null;
  desiredSalaryCurrency?: string | null;
  desiredSalaryPeriod?: SalaryPeriod | null;
  availableFrom?: Date | null;
  languages?: string[];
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
      // Scalar lists reject null, so an absent preference becomes an empty list.
      employmentPreferences: command.employmentPreferences ?? [],
      shiftPreferences: command.shiftPreferences ?? [],
      languages: command.languages ?? [],
      openToRemote: command.openToRemote ?? false,
      openToRelocation: command.openToRelocation ?? false,
      desiredSalaryMin: command.desiredSalaryMin,
      desiredSalaryMax: command.desiredSalaryMax,
      desiredSalaryCurrency: command.desiredSalaryCurrency,
      desiredSalaryPeriod: command.desiredSalaryPeriod,
      availableFrom: command.availableFrom,
    };

    return this.prisma.doctorProfile.upsert({
      where: { userId },
      update: updateData,
      create: createData,
    });
  }
}

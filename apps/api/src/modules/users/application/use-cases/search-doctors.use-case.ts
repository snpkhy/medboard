import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';

export interface DoctorSearchCriteria {
  specialization?: string;
  city?: string;
  minExperience?: number;
  openToRemote?: boolean;
  openToRelocation?: boolean;
  limit?: number;
  offset?: number;
}

export interface DoctorSummaryResult {
  userId: string;
  firstName: string;
  lastName: string;
  specialization: string;
  yearsOfExp: number;
  bio: string | null;
  city: string | null;
  country: string | null;
  openToRemote: boolean;
  openToRelocation: boolean;
  availableFrom: Date | null;
}

@Injectable()
export class SearchDoctorsUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(
    criteria: DoctorSearchCriteria,
  ): Promise<{ items: DoctorSummaryResult[]; total: number }> {
    const limit = Math.min(criteria.limit ?? 12, 50);
    const offset = criteria.offset ?? 0;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const profileWhere: Record<string, any> = {};

    if (criteria.specialization) {
      profileWhere.specialization = { contains: criteria.specialization, mode: 'insensitive' };
    }
    if (criteria.city) {
      profileWhere.city = { contains: criteria.city, mode: 'insensitive' };
    }
    if (criteria.minExperience != null) {
      profileWhere.yearsOfExp = { gte: criteria.minExperience };
    }
    if (criteria.openToRemote === true) {
      profileWhere.openToRemote = true;
    }
    if (criteria.openToRelocation === true) {
      profileWhere.openToRelocation = true;
    }

    const hasProfileFilter = Object.keys(profileWhere).length > 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = {
      role: 'DOCTOR' as const,
    };
    if (hasProfileFilter) {
      where.doctorProfile = profileWhere;
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: { doctorProfile: true },
        take: limit,
        skip: offset,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    const items: DoctorSummaryResult[] = [];
    for (const u of users) {
      const p = u.doctorProfile;
      items.push({
        userId: u.id,
        firstName: u.firstName,
        lastName: u.lastName,
        specialization: p?.specialization || '',
        yearsOfExp: p?.yearsOfExp ?? 0,
        bio: p?.bio ? p.bio.slice(0, 200) : null,
        city: p?.city ?? null,
        country: p?.country ?? null,
        openToRemote: p?.openToRemote ?? false,
        openToRelocation: p?.openToRelocation ?? false,
        availableFrom: p?.availableFrom ?? null,
      });
    }

    return { items, total };
  }
}

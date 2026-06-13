import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';
import { EmployerDirectoryReader } from '../../application/ports/employer-directory.reader';

@Injectable()
export class PrismaEmployerDirectoryReader implements EmployerDirectoryReader {
  constructor(private readonly prisma: PrismaService) {}

  async getCompanyNames(employerIds: string[]): Promise<Map<string, string>> {
    const ids = [...new Set(employerIds)].filter(Boolean);
    if (ids.length === 0) return new Map();

    const rows = await this.prisma.employerProfile.findMany({
      where: { userId: { in: ids } },
      select: { userId: true, companyName: true },
    });
    return new Map(rows.map((r) => [r.userId, r.companyName]));
  }
}

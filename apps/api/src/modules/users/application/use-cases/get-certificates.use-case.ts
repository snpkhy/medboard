import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';

@Injectable()
export class GetCertificatesUseCase {
  constructor(private readonly prisma: PrismaService) {}

  execute(doctorProfileId: string) {
    return this.prisma.certificate.findMany({
      where: { doctorProfileId },
      orderBy: { createdAt: 'desc' },
    });
  }
}

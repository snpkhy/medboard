import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';
import { CERTIFICATE_STORAGE, CertificateStorage } from '../ports/certificate-storage';

export interface DeleteCertificateCommand {
  userId: string;
  certificateId: string;
}

@Injectable()
export class DeleteCertificateUseCase {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CERTIFICATE_STORAGE) private readonly storage: CertificateStorage,
  ) {}

  async execute({ userId, certificateId }: DeleteCertificateCommand): Promise<string> {
    const certificate = await this.prisma.certificate.findFirst({
      where: { id: certificateId, doctorProfile: { userId } },
      select: { id: true, filePath: true },
    });
    if (!certificate) throw new NotFoundException('Certificate not found');

    await this.prisma.certificate.delete({ where: { id: certificate.id } });
    // Row is the source of truth; a failed file cleanup must not resurrect it.
    try {
      await this.storage.remove(certificate.filePath);
    } catch {
      // Orphaned file in the bucket is acceptable; deletion already succeeded.
    }
    return certificate.id;
  }
}

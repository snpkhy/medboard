import { randomUUID } from 'crypto';

import { BadRequestException, Inject, Injectable } from '@nestjs/common';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';
import { CERTIFICATE_STORAGE, CertificateStorage } from '../ports/certificate-storage';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export interface AddCertificateCommand {
  userId: string;
  title: string;
  issuer?: string | null;
  issuedAt?: Date | null;
  expiresAt?: Date | null;
  fileName: string;
  mimeType: string;
  fileBase64: string;
}

@Injectable()
export class AddCertificateUseCase {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CERTIFICATE_STORAGE) private readonly storage: CertificateStorage,
  ) {}

  async execute(command: AddCertificateCommand) {
    if (!ALLOWED_MIME_TYPES.has(command.mimeType)) {
      throw new BadRequestException('Only PDF, JPEG, PNG or WebP files are allowed');
    }

    const data = Buffer.from(command.fileBase64, 'base64');
    if (data.length === 0) {
      throw new BadRequestException('Certificate file is empty');
    }
    if (data.length > MAX_FILE_BYTES) {
      throw new BadRequestException('Certificate file must be 10MB or smaller');
    }

    const profile = await this.prisma.doctorProfile.findUnique({
      where: { userId: command.userId },
      select: { id: true },
    });
    if (!profile) {
      throw new BadRequestException('Complete your doctor profile before adding certificates');
    }

    const safeName = command.fileName.replace(/[^\w.-]+/g, '_').slice(-100) || 'certificate';
    const filePath = `${profile.id}/${randomUUID()}-${safeName}`;

    await this.storage.upload(filePath, data, command.mimeType);

    try {
      return await this.prisma.certificate.create({
        data: {
          doctorProfileId: profile.id,
          title: command.title,
          issuer: command.issuer ?? null,
          issuedAt: command.issuedAt ?? null,
          expiresAt: command.expiresAt ?? null,
          filePath,
          fileName: command.fileName,
          mimeType: command.mimeType,
        },
      });
    } catch (err) {
      // Row creation failed after the file landed in storage — remove the
      // orphaned upload so the two stay consistent, then surface the error.
      await this.storage.remove(filePath).catch(() => undefined);
      throw err;
    }
  }
}

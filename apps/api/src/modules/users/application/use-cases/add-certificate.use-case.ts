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

/**
 * Leading bytes each accepted type must start with. `mimeType` arrives from the
 * client, so the allow-list alone only proves the *label* is acceptable — without
 * this, arbitrary binary content can be stored and later served as
 * `application/pdf` to whoever downloads a licence document.
 */
const MAGIC_BYTES: Record<string, readonly number[][]> = {
  'application/pdf': [[0x25, 0x50, 0x44, 0x46]], // %PDF
  'image/jpeg': [[0xff, 0xd8, 0xff]],
  'image/png': [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  // RIFF....WEBP — bytes 4-7 are the length, so they are not part of the check.
  'image/webp': [[0x52, 0x49, 0x46, 0x46]],
};

function matchesDeclaredType(data: Buffer, mimeType: string): boolean {
  const signatures = MAGIC_BYTES[mimeType];
  if (!signatures) return false;

  const matchesSignature = signatures.some(
    (signature) =>
      data.length >= signature.length && signature.every((byte, i) => data[i] === byte),
  );
  if (!matchesSignature) return false;

  // WebP additionally carries its format tag after the size field.
  if (mimeType === 'image/webp') {
    return data.length >= 12 && data.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  return true;
}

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
    if (!matchesDeclaredType(data, command.mimeType)) {
      throw new BadRequestException('File contents do not match the declared file type');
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

import { BadRequestException } from '@nestjs/common';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';
import { CertificateStorage } from '../ports/certificate-storage';

import { AddCertificateUseCase } from './add-certificate.use-case';

describe('AddCertificateUseCase', () => {
  let prisma: { doctorProfile: { findUnique: jest.Mock }; certificate: { create: jest.Mock } };
  let storage: jest.Mocked<CertificateStorage>;
  let useCase: AddCertificateUseCase;

  const validCommand = {
    userId: 'user-1',
    title: 'Board Certification',
    fileName: 'cert.pdf',
    mimeType: 'application/pdf',
    fileBase64: Buffer.from('pdf-bytes').toString('base64'),
  };

  beforeEach(() => {
    prisma = {
      doctorProfile: { findUnique: jest.fn() },
      certificate: { create: jest.fn() },
    };
    storage = {
      upload: jest.fn().mockResolvedValue(undefined),
      createSignedUrl: jest.fn(),
      remove: jest.fn().mockResolvedValue(undefined),
    };
    useCase = new AddCertificateUseCase(prisma as unknown as PrismaService, storage);
  });

  it('uploads the file and creates a certificate row for the doctor profile', async () => {
    prisma.doctorProfile.findUnique.mockResolvedValue({ id: 'profile-1' });
    prisma.certificate.create.mockResolvedValue({ id: 'cert-1' });

    const result = await useCase.execute(validCommand);

    expect(storage.upload).toHaveBeenCalledWith(
      expect.stringMatching(/^profile-1\//),
      expect.any(Buffer),
      'application/pdf',
    );
    expect(prisma.certificate.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        doctorProfileId: 'profile-1',
        title: 'Board Certification',
        fileName: 'cert.pdf',
        mimeType: 'application/pdf',
      }),
    });
    expect(result).toEqual({ id: 'cert-1' });
  });

  it('removes the uploaded file when the DB row creation fails', async () => {
    prisma.doctorProfile.findUnique.mockResolvedValue({ id: 'profile-1' });
    prisma.certificate.create.mockRejectedValue(new Error('db down'));

    await expect(useCase.execute(validCommand)).rejects.toThrow('db down');

    expect(storage.upload).toHaveBeenCalled();
    expect(storage.remove).toHaveBeenCalledWith(expect.stringMatching(/^profile-1\//));
  });

  it('rejects disallowed mime types', async () => {
    await expect(
      useCase.execute({ ...validCommand, mimeType: 'application/zip' }),
    ).rejects.toThrow(BadRequestException);
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it('rejects an empty file', async () => {
    await expect(useCase.execute({ ...validCommand, fileBase64: '' })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects files over 10MB', async () => {
    const big = Buffer.alloc(10 * 1024 * 1024 + 1).toString('base64');
    await expect(useCase.execute({ ...validCommand, fileBase64: big })).rejects.toThrow(
      BadRequestException,
    );
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it('requires a completed doctor profile', async () => {
    prisma.doctorProfile.findUnique.mockResolvedValue(null);
    await expect(useCase.execute(validCommand)).rejects.toThrow(BadRequestException);
    expect(storage.upload).not.toHaveBeenCalled();
  });
});

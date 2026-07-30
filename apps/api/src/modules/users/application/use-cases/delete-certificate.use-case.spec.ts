import { NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';
import { CertificateStorage } from '../ports/certificate-storage';

import { DeleteCertificateUseCase } from './delete-certificate.use-case';

describe('DeleteCertificateUseCase', () => {
  let prisma: { certificate: { findFirst: jest.Mock; delete: jest.Mock } };
  let storage: jest.Mocked<CertificateStorage>;
  let useCase: DeleteCertificateUseCase;

  beforeEach(() => {
    prisma = { certificate: { findFirst: jest.fn(), delete: jest.fn() } };
    storage = { upload: jest.fn(), createSignedUrl: jest.fn(), remove: jest.fn() };
    useCase = new DeleteCertificateUseCase(prisma as unknown as PrismaService, storage);
  });

  it('deletes the row and the stored file for the owner', async () => {
    prisma.certificate.findFirst.mockResolvedValue({ id: 'cert-1', filePath: 'p/f.pdf' });

    const result = await useCase.execute({ userId: 'user-1', certificateId: 'cert-1' });

    expect(prisma.certificate.findFirst).toHaveBeenCalledWith({
      where: { id: 'cert-1', doctorProfile: { userId: 'user-1' } },
      select: { id: true, filePath: true },
    });
    expect(prisma.certificate.delete).toHaveBeenCalledWith({ where: { id: 'cert-1' } });
    expect(storage.remove).toHaveBeenCalledWith('p/f.pdf');
    expect(result).toBe('cert-1');
  });

  it("throws NotFound for another user's certificate", async () => {
    prisma.certificate.findFirst.mockResolvedValue(null);
    await expect(useCase.execute({ userId: 'intruder', certificateId: 'cert-1' })).rejects.toThrow(
      NotFoundException,
    );
    expect(prisma.certificate.delete).not.toHaveBeenCalled();
  });

  it('still succeeds when file cleanup fails', async () => {
    prisma.certificate.findFirst.mockResolvedValue({ id: 'cert-1', filePath: 'p/f.pdf' });
    storage.remove.mockRejectedValue(new Error('bucket unavailable'));

    await expect(useCase.execute({ userId: 'user-1', certificateId: 'cert-1' })).resolves.toBe(
      'cert-1',
    );
  });
});

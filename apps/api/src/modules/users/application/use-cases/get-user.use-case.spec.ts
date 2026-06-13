import { NotFoundException } from '@nestjs/common';

import { GetUserUseCase } from './get-user.use-case';

describe('GetUserUseCase', () => {
  let prisma: { user: { findUnique: jest.Mock } };
  let useCase: GetUserUseCase;

  beforeEach(() => {
    prisma = { user: { findUnique: jest.fn() } };
    useCase = new GetUserUseCase(prisma as any);
  });

  it('returns the user with profiles included', async () => {
    const user = { id: 'u1', doctorProfile: null, employerProfile: null };
    prisma.user.findUnique.mockResolvedValue(user);

    const result = await useCase.execute('u1');

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: 'u1' },
      include: { doctorProfile: true, employerProfile: true },
    });
    expect(result).toBe(user);
  });

  it('throws NotFound when no user matches', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(useCase.execute('missing')).rejects.toBeInstanceOf(NotFoundException);
  });
});

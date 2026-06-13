import { UpdateEmployerProfileUseCase } from './update-employer-profile.use-case';

describe('UpdateEmployerProfileUseCase', () => {
  let prisma: { employerProfile: { upsert: jest.Mock } };
  let useCase: UpdateEmployerProfileUseCase;

  beforeEach(() => {
    prisma = { employerProfile: { upsert: jest.fn().mockResolvedValue({}) } };
    useCase = new UpdateEmployerProfileUseCase(prisma as any);
  });

  it('trims the company name in both update and create payloads', async () => {
    await useCase.execute('u1', { companyName: '  Acme Health  ', website: 'x.com' });

    const arg = prisma.employerProfile.upsert.mock.calls[0][0];
    expect(arg.where).toEqual({ userId: 'u1' });
    expect(arg.update.companyName).toBe('Acme Health');
    expect(arg.update.website).toBe('x.com');
    expect(arg.create.companyName).toBe('Acme Health');
    expect(arg.create.user).toEqual({ connect: { id: 'u1' } });
  });

  it('strips undefined keys and defaults company name to empty on create', async () => {
    await useCase.execute('u1', { website: undefined });

    const arg = prisma.employerProfile.upsert.mock.calls[0][0];
    expect('website' in arg.update).toBe(false);
    expect(arg.create.companyName).toBe('');
  });
});

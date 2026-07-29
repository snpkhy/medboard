import { UpdateDoctorProfileUseCase } from './update-doctor-profile.use-case';

describe('UpdateDoctorProfileUseCase', () => {
  let prisma: { doctorProfile: { upsert: jest.Mock } };
  let useCase: UpdateDoctorProfileUseCase;

  beforeEach(() => {
    prisma = { doctorProfile: { upsert: jest.fn().mockResolvedValue({}) } };
    useCase = new UpdateDoctorProfileUseCase(prisma as any);
  });

  it('upserts keyed by userId and strips undefined values from the update', async () => {
    await useCase.execute('u1', { specialization: 'ICU', yearsOfExp: undefined, bio: 'hi' });

    const arg = prisma.doctorProfile.upsert.mock.calls[0][0];
    expect(arg.where).toEqual({ userId: 'u1' });
    expect(arg.update).toEqual({ specialization: 'ICU', bio: 'hi' });
    expect('yearsOfExp' in arg.update).toBe(false);
  });

  it('builds create data with defaults and connects the user', async () => {
    await useCase.execute('u1', {});

    const arg = prisma.doctorProfile.upsert.mock.calls[0][0];
    expect(arg.create.user).toEqual({ connect: { id: 'u1' } });
    expect(arg.create.specialization).toBe('');
    expect(arg.create.yearsOfExp).toBe(0);
  });

  it('defaults preference lists and flags on create, since scalar lists reject null', async () => {
    await useCase.execute('u1', {});

    const { create } = prisma.doctorProfile.upsert.mock.calls[0][0];
    expect(create.employmentPreferences).toEqual([]);
    expect(create.shiftPreferences).toEqual([]);
    expect(create.languages).toEqual([]);
    expect(create.openToRemote).toBe(false);
    expect(create.openToRelocation).toBe(false);
  });

  it('persists job-search preferences on update', async () => {
    await useCase.execute('u1', {
      employmentPreferences: ['FULL_TIME', 'LOCUM'] as never,
      shiftPreferences: ['NIGHT'] as never,
      openToRemote: true,
      desiredSalaryMin: 90_000,
      desiredSalaryPeriod: 'YEAR' as never,
      languages: ['Ukrainian', 'English'],
    });

    const { update } = prisma.doctorProfile.upsert.mock.calls[0][0];
    expect(update.employmentPreferences).toEqual(['FULL_TIME', 'LOCUM']);
    expect(update.shiftPreferences).toEqual(['NIGHT']);
    expect(update.openToRemote).toBe(true);
    expect(update.desiredSalaryMin).toBe(90_000);
    expect(update.languages).toEqual(['Ukrainian', 'English']);
  });

  it('keeps an explicit false and clears a nulled salary bound', async () => {
    // `false`/`null` are meaningful edits; only `undefined` means "leave alone".
    await useCase.execute('u1', { openToRemote: false, desiredSalaryMax: null });

    const { update } = prisma.doctorProfile.upsert.mock.calls[0][0];
    expect(update.openToRemote).toBe(false);
    expect(update.desiredSalaryMax).toBeNull();
  });
});

import { SearchDoctorsUseCase } from './search-doctors.use-case';

describe('SearchDoctorsUseCase', () => {
  let prisma: {
    user: {
      findMany: jest.Mock;
      count: jest.Mock;
    };
  };
  let useCase: SearchDoctorsUseCase;

  const mockUsers = [
    {
      id: 'doc-1',
      firstName: 'Olena',
      lastName: 'Kovalenko',
      doctorProfile: {
        specialization: 'Cardiology',
        yearsOfExp: 8,
        bio: 'Experienced cardiologist with focus on interventional procedures.',
        city: 'Kyiv',
        country: 'Ukraine',
        openToRemote: true,
        openToRelocation: false,
        availableFrom: new Date('2026-09-01'),
      },
    },
    {
      id: 'doc-2',
      firstName: 'Taras',
      lastName: 'Shevchenko',
      doctorProfile: {
        specialization: 'Dermatology',
        yearsOfExp: 5,
        bio: null,
        city: 'Lviv',
        country: 'Ukraine',
        openToRemote: false,
        openToRelocation: true,
        availableFrom: null,
      },
    },
  ];

  beforeEach(() => {
    prisma = {
      user: {
        findMany: jest.fn().mockResolvedValue(mockUsers),
        count: jest.fn().mockResolvedValue(2),
      },
    };
    useCase = new SearchDoctorsUseCase(prisma as never);
  });

  it('returns mapped doctor summaries with total count', async () => {
    const result = await useCase.execute({});

    expect(result.total).toBe(2);
    expect(result.items).toHaveLength(2);
    expect(result.items[0]).toEqual({
      userId: 'doc-1',
      firstName: 'Olena',
      lastName: 'Kovalenko',
      specialization: 'Cardiology',
      yearsOfExp: 8,
      bio: 'Experienced cardiologist with focus on interventional procedures.',
      city: 'Kyiv',
      country: 'Ukraine',
      openToRemote: true,
      openToRelocation: false,
      availableFrom: new Date('2026-09-01'),
    });
  });

  it('filters by specialization and city with case-insensitive matching', async () => {
    await useCase.execute({
      specialization: 'cardio',
      city: 'kyiv',
      minExperience: 5,
      openToRemote: true,
      openToRelocation: true,
    });

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          role: 'DOCTOR',
          doctorProfile: {
            isNot: null,
            specialization: { contains: 'cardio', mode: 'insensitive' },
            city: { contains: 'kyiv', mode: 'insensitive' },
            yearsOfExp: { gte: 5 },
            openToRemote: true,
            openToRelocation: true,
          },
        },
      }),
    );
  });

  it('caps limit at 50', async () => {
    await useCase.execute({ limit: 100 });

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        take: 50,
      }),
    );
  });
});

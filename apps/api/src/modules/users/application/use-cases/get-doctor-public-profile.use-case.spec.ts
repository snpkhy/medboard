import { NotFoundException } from '@nestjs/common';

import { GetDoctorPublicProfileUseCase } from './get-doctor-public-profile.use-case';

describe('GetDoctorPublicProfileUseCase', () => {
  let prisma: {
    user: { findUnique: jest.Mock };
    jobApplication: { findFirst: jest.Mock };
  };
  let useCase: GetDoctorPublicProfileUseCase;

  const doctor = {
    id: 'doc-1',
    role: 'DOCTOR',
    firstName: 'Olena',
    lastName: 'Kovalenko',
    doctorProfile: { id: 'dp-1', licenseNumber: 'LIC-42' },
  };

  const input = { doctorUserId: 'doc-1', employerUserId: 'emp-1' };

  beforeEach(() => {
    prisma = {
      user: { findUnique: jest.fn().mockResolvedValue(doctor) },
      jobApplication: { findFirst: jest.fn().mockResolvedValue({ id: 'app-1' }) },
    };
    useCase = new GetDoctorPublicProfileUseCase(prisma as never);
  });

  it('returns the profile to an employer', async () => {
    const result = await useCase.execute(input);

    expect(result).toEqual({
      userId: 'doc-1',
      firstName: 'Olena',
      lastName: 'Kovalenko',
      profile: doctor.doctorProfile,
    });
  });

  it('answers NotFound when doctor user does not exist', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(useCase.execute(input)).rejects.toThrow('Doctor not found');
  });

  it('refuses a non-doctor user id', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...doctor, role: 'EMPLOYER' });

    await expect(useCase.execute(input)).rejects.toBeInstanceOf(NotFoundException);
  });
});

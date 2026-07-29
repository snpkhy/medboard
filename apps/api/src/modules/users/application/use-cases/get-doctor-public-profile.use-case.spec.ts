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

  it('returns the profile to an employer the doctor applied to', async () => {
    const result = await useCase.execute(input);

    expect(result).toEqual({
      userId: 'doc-1',
      firstName: 'Olena',
      lastName: 'Kovalenko',
      profile: doctor.doctorProfile,
    });
  });

  it('scopes the relationship check to jobs owned by the asking employer', async () => {
    await useCase.execute(input);

    expect(prisma.jobApplication.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { doctorId: 'doc-1', job: { employerId: 'emp-1' } },
      }),
    );
  });

  it('refuses an employer with no application from that doctor', async () => {
    // The core fix: the EMPLOYER role alone must not expose licence numbers and
    // certificate files, since anyone can self-register as an employer.
    prisma.jobApplication.findFirst.mockResolvedValue(null);

    await expect(useCase.execute(input)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('answers NotFound rather than revealing that the id is a doctor', async () => {
    prisma.jobApplication.findFirst.mockResolvedValue(null);

    // Same error as a non-existent user, so the query cannot enumerate doctors.
    await expect(useCase.execute(input)).rejects.toThrow('Doctor not found');

    prisma.user.findUnique.mockResolvedValue(null);
    await expect(useCase.execute(input)).rejects.toThrow('Doctor not found');
  });

  it('refuses a non-doctor user id', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...doctor, role: 'EMPLOYER' });

    await expect(useCase.execute(input)).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.jobApplication.findFirst).not.toHaveBeenCalled();
  });
});

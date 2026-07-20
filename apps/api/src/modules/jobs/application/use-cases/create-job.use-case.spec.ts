import { BadRequestException } from '@nestjs/common';

import { Job } from '../../domain/entities/job.entity';
import { JobRepository } from '../../domain/repositories/job.repository';
import { EmploymentType } from '../../domain/value-objects/employment-type.vo';

import { CreateJobUseCase } from './create-job.use-case';

function makeRepo(): jest.Mocked<JobRepository> {
  return {
    findById: jest.fn(),
    search: jest.fn(),
      count: jest.fn(),
    save: jest.fn().mockResolvedValue(undefined),
    delete: jest.fn(),
  };
}

const baseInput = {
  employerId: 'emp-1',
  title: 'Nurse',
  description: 'desc',
  specialization: 'ICU',
  employmentType: EmploymentType.FULL_TIME,
};

describe('CreateJobUseCase', () => {
  let repo: jest.Mocked<JobRepository>;
  let useCase: CreateJobUseCase;

  beforeEach(() => {
    repo = makeRepo();
    useCase = new CreateJobUseCase(repo);
  });

  it('creates a draft job and persists it', async () => {
    const result = await useCase.execute(baseInput);
    expect(result.id).toEqual(expect.any(String));
    expect(repo.save).toHaveBeenCalledTimes(1);
    const saved = repo.save.mock.calls[0][0] as Job;
    expect(saved.employerId).toBe('emp-1');
    expect(saved.title).toBe('Nurse');
    expect(saved.salary).toBeUndefined();
  });

  it('builds a SalaryRange when both bounds are present', async () => {
    await useCase.execute({ ...baseInput, salaryMin: 100, salaryMax: 200, currency: 'eur' });
    const saved = repo.save.mock.calls[0][0] as Job;
    expect(saved.salary?.min).toBe(100);
    expect(saved.salary?.max).toBe(200);
    expect(saved.salary?.currency).toBe('EUR');
  });

  it('rejects a one-sided salary range (min without max)', async () => {
    await expect(useCase.execute({ ...baseInput, salaryMin: 100 })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('rejects a one-sided salary range (max without min)', async () => {
    await expect(useCase.execute({ ...baseInput, salaryMax: 200 })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});

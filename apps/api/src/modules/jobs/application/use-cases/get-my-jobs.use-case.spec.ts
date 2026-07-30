import { makeJob } from '../../../../../test/helpers/job.factory';
import { JobRepository } from '../../domain/repositories/job.repository';
import { EmployerDirectoryReader } from '../ports/employer-directory.reader';

import { GetMyJobsUseCase } from './get-my-jobs.use-case';

describe('GetMyJobsUseCase', () => {
  let jobs: jest.Mocked<JobRepository>;
  let employers: jest.Mocked<EmployerDirectoryReader>;
  let useCase: GetMyJobsUseCase;

  beforeEach(() => {
    jobs = {
      findById: jest.fn(),
      search: jest.fn(),
      count: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };
    employers = { getCompanyNames: jest.fn() };
    jobs.search.mockResolvedValue([]);
    employers.getCompanyNames.mockResolvedValue(new Map());
    useCase = new GetMyJobsUseCase(jobs, employers);
  });

  it('searches the employer scope with publishedOnly: false', async () => {
    await useCase.execute({ employerId: 'emp-1' });
    expect(jobs.search).toHaveBeenCalledWith(
      expect.objectContaining({ employerId: 'emp-1', publishedOnly: false }),
    );
  });

  it('defaults limit to 100 and offset to 0 when unset', async () => {
    await useCase.execute({ employerId: 'emp-1' });
    expect(jobs.search).toHaveBeenCalledWith(expect.objectContaining({ limit: 100, offset: 0 }));
  });

  it('clamps a negative offset to 0', async () => {
    await useCase.execute({ employerId: 'emp-1', offset: -50 });
    expect(jobs.search.mock.calls[0][0].offset).toBe(0);
  });

  it('clamps limit into the 1..100 range', async () => {
    await useCase.execute({ employerId: 'emp-1', limit: 5000 });
    expect(jobs.search.mock.calls[0][0].limit).toBe(100);

    jobs.search.mockClear();
    await useCase.execute({ employerId: 'emp-1', limit: 0 });
    expect(jobs.search.mock.calls[0][0].limit).toBe(1);

    jobs.search.mockClear();
    await useCase.execute({ employerId: 'emp-1', limit: -3 });
    expect(jobs.search.mock.calls[0][0].limit).toBe(1);
  });

  it('enriches results with employer names', async () => {
    jobs.search.mockResolvedValue([makeJob({ id: 'j1', employerId: 'emp-1' })]);
    employers.getCompanyNames.mockResolvedValue(new Map([['emp-1', 'Acme']]));

    const result = await useCase.execute({ employerId: 'emp-1' });
    expect(result[0].employerName).toBe('Acme');
  });
});

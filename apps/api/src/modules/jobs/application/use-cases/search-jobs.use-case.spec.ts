import { makeJob } from '../../../../../test/helpers/job.factory';
import { JobRepository } from '../../domain/repositories/job.repository';
import { EmployerDirectoryReader } from '../ports/employer-directory.reader';

import { SearchJobsUseCase } from './search-jobs.use-case';

describe('SearchJobsUseCase', () => {
  let jobs: jest.Mocked<JobRepository>;
  let employers: jest.Mocked<EmployerDirectoryReader>;
  let useCase: SearchJobsUseCase;

  beforeEach(() => {
    jobs = {
      findById: jest.fn(),
      search: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };
    employers = { getCompanyNames: jest.fn() };
    useCase = new SearchJobsUseCase(jobs, employers);
  });

  it('forces publishedOnly: true regardless of the supplied criteria', async () => {
    jobs.search.mockResolvedValue([]);
    employers.getCompanyNames.mockResolvedValue(new Map());

    await useCase.execute({ publishedOnly: false, query: 'icu' });

    expect(jobs.search).toHaveBeenCalledWith(
      expect.objectContaining({ publishedOnly: true, query: 'icu' }),
    );
  });

  it('enriches results with employer names', async () => {
    jobs.search.mockResolvedValue([makeJob({ id: 'j1', employerId: 'emp-1' })]);
    employers.getCompanyNames.mockResolvedValue(new Map([['emp-1', 'Acme Health']]));

    const result = await useCase.execute({});

    expect(employers.getCompanyNames).toHaveBeenCalledWith(['emp-1']);
    expect(result[0].employerName).toBe('Acme Health');
    expect(result[0].id).toBe('j1');
  });

  it('uses null for employers without a directory entry', async () => {
    jobs.search.mockResolvedValue([makeJob({ id: 'j1', employerId: 'emp-x' })]);
    employers.getCompanyNames.mockResolvedValue(new Map());

    const result = await useCase.execute({});
    expect(result[0].employerName).toBeNull();
  });
});

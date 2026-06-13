import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { UseCase } from '../../../../shared/application/use-case.interface';
import { JOB_REPOSITORY, JobRepository } from '../../domain/repositories/job.repository';
import { assertJobOwner } from '../guards/assert-job-owner';

export interface CloseJobInput {
  id: string;
  employerId: string;
}

@Injectable()
export class CloseJobUseCase implements UseCase<CloseJobInput, { id: string }> {
  constructor(@Inject(JOB_REPOSITORY) private readonly jobs: JobRepository) {}

  async execute({ id, employerId }: CloseJobInput): Promise<{ id: string }> {
    const job = await this.jobs.findById(id);
    if (!job) throw new NotFoundException('Job not found');
    assertJobOwner(job, employerId);
    job.close();
    await this.jobs.save(job);
    return { id: job.id };
  }
}

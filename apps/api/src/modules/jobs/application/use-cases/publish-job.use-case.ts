import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { UseCase } from '../../../../shared/application/use-case.interface';
import { JOB_REPOSITORY, JobRepository } from '../../domain/repositories/job.repository';
import { assertJobOwner } from '../guards/assert-job-owner';

export interface PublishJobInput {
  id: string;
  employerId: string;
}

@Injectable()
export class PublishJobUseCase implements UseCase<PublishJobInput, { id: string }> {
  constructor(@Inject(JOB_REPOSITORY) private readonly jobs: JobRepository) {}

  async execute({ id, employerId }: PublishJobInput): Promise<{ id: string }> {
    const job = await this.jobs.findById(id);
    if (!job) throw new NotFoundException('Job not found');
    assertJobOwner(job, employerId);
    job.publish();
    await this.jobs.save(job);
    return { id: job.id };
  }
}

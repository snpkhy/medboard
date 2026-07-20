import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';

import { UseCase } from '../../../../shared/application/use-case.interface';
import { JOB_REPOSITORY, JobRepository } from '../../domain/repositories/job.repository';
import { EmploymentType } from '../../domain/value-objects/employment-type.vo';
import { SalaryPeriod } from '../../domain/value-objects/salary-period.vo';
import { SalaryRange } from '../../domain/value-objects/salary-range.vo';
import { Shift } from '../../domain/value-objects/shift.vo';
import { assertJobOwner } from '../guards/assert-job-owner';

export interface UpdateJobInput {
  id: string;
  employerId: string;
  title: string;
  description: string;
  summary?: string;
  specialization: string;
  employmentType: EmploymentType;
  shift?: Shift;
  experience?: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryPeriod?: SalaryPeriod;
  currency?: string;
  requirements?: string[];
  benefits?: string[];
  city?: string;
  country?: string;
  remote?: boolean;
  urgent?: boolean;
}

@Injectable()
export class UpdateJobUseCase implements UseCase<UpdateJobInput, { id: string }> {
  constructor(@Inject(JOB_REPOSITORY) private readonly jobs: JobRepository) {}

  async execute(input: UpdateJobInput): Promise<{ id: string }> {
    if ((input.salaryMin == null) !== (input.salaryMax == null)) {
      throw new BadRequestException('Provide both salaryMin and salaryMax, or neither');
    }

    const job = await this.jobs.findById(input.id);
    if (!job) throw new NotFoundException('Job not found');
    assertJobOwner(job, input.employerId);

    const salary =
      input.salaryMin != null && input.salaryMax != null
        ? SalaryRange.create(input.salaryMin, input.salaryMax, input.currency)
        : undefined;

    job.updateDetails({
      title: input.title,
      description: input.description,
      summary: input.summary,
      specialization: input.specialization,
      employmentType: input.employmentType,
      shift: input.shift,
      experience: input.experience,
      salary,
      salaryPeriod: input.salaryPeriod,
      requirements: input.requirements,
      benefits: input.benefits,
      city: input.city,
      country: input.country,
      remote: input.remote,
      urgent: input.urgent,
    });

    await this.jobs.save(job);
    return { id: job.id };
  }
}

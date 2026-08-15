import { Injectable } from '@nestjs/common';
import {
  JobStatus as PrismaJobStatus,
  EmploymentType as PrismaEmploymentType,
  Shift as PrismaShift,
  SalaryPeriod as PrismaSalaryPeriod,
  Prisma,
} from '@prisma/client';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';
import { Job } from '../../domain/entities/job.entity';
import { JobRepository, JobSearchCriteria } from '../../domain/repositories/job.repository';

import { JobMapper } from './job.mapper';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class PrismaJobRepository implements JobRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Job | null> {
    if (!UUID_RE.test(id)) return null;
    const row = await this.prisma.job.findUnique({ where: { id } });
    return row ? JobMapper.toDomain(row) : null;
  }

  private static buildWhere(criteria: JobSearchCriteria): Prisma.JobWhereInput {
    return {
      ...(criteria.publishedOnly ? { status: PrismaJobStatus.PUBLISHED } : {}),
      ...(criteria.employerId ? { employerId: criteria.employerId } : {}),
      ...(criteria.specializations?.length
        ? { specialization: { in: criteria.specializations } }
        : {}),
      ...(criteria.employmentTypes?.length
        ? { employmentType: { in: criteria.employmentTypes as unknown as PrismaEmploymentType[] } }
        : {}),
      ...(criteria.shifts?.length
        ? { shift: { in: criteria.shifts as unknown as PrismaShift[] } }
        : {}),
      ...(criteria.city ? { city: { contains: criteria.city, mode: 'insensitive' } } : {}),
      ...(criteria.country ? { country: { contains: criteria.country, mode: 'insensitive' } } : {}),
      ...(criteria.remote != null ? { remote: criteria.remote } : {}),
      ...(criteria.urgent != null ? { urgent: criteria.urgent } : {}),
      ...(criteria.salaryMin != null ? { salaryMax: { gte: criteria.salaryMin } } : {}),
      ...(criteria.currency ? { currency: criteria.currency } : {}),
      ...(criteria.query
        ? {
            OR: [
              { title: { contains: criteria.query, mode: 'insensitive' } },
              { specialization: { contains: criteria.query, mode: 'insensitive' } },
              {
                employer: {
                  employerProfile: {
                    companyName: { contains: criteria.query, mode: 'insensitive' },
                  },
                },
              },
            ],
          }
        : {}),
    };
  }

  private static buildOrderBy(criteria: JobSearchCriteria): Prisma.JobOrderByWithRelationInput[] {
    // `id` is the unique tie-breaker so offset pagination is stable when the
    // primary sort key (publishedAt / salary) has duplicate values.
    switch (criteria.sort) {
      case 'SALARY_DESC':
        return [
          { salaryMax: { sort: 'desc', nulls: 'last' } },
          { publishedAt: 'desc' },
          { id: 'desc' },
        ];
      case 'SALARY_ASC':
        return [
          { salaryMin: { sort: 'asc', nulls: 'last' } },
          { publishedAt: 'desc' },
          { id: 'desc' },
        ];
      case 'NEWEST':
      default:
        return [{ publishedAt: 'desc' }, { id: 'desc' }];
    }
  }

  async search(criteria: JobSearchCriteria): Promise<Job[]> {
    const rows = await this.prisma.job.findMany({
      where: PrismaJobRepository.buildWhere(criteria),
      take: criteria.limit ?? 20,
      skip: criteria.offset ?? 0,
      orderBy: PrismaJobRepository.buildOrderBy(criteria),
    });
    return rows.map(JobMapper.toDomain);
  }

  async count(criteria: JobSearchCriteria): Promise<number> {
    return this.prisma.job.count({ where: PrismaJobRepository.buildWhere(criteria) });
  }

  async save(job: Job): Promise<void> {
    const data = {
      id: job.id,
      employerId: job.employerId,
      title: job.title,
      description: job.description,
      summary: job.summary ?? null,
      specialization: job.specialization,
      employmentType: job.employmentType as unknown as PrismaEmploymentType,
      shift: (job.shift as unknown as PrismaShift) ?? null,
      experience: job.experience ?? null,
      salaryMin: job.salary?.min ?? null,
      salaryMax: job.salary?.max ?? null,
      salaryPeriod: job.salaryPeriod as unknown as PrismaSalaryPeriod,
      currency: job.salary?.currency ?? 'UAH',
      requirements: job.requirements,
      benefits: job.benefits,
      city: job.city ?? null,
      country: job.country ?? null,
      remote: job.remote,
      urgent: job.urgent,
      status: job.status as unknown as PrismaJobStatus,
      publishedAt: job.publishedAt ?? null,
    };
    await this.prisma.job.upsert({
      where: { id: job.id },
      create: data,
      update: data,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.job.delete({ where: { id } });
  }
}

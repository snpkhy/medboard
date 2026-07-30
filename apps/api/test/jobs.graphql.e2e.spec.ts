import { tmpdir } from 'os';
import { join } from 'path';

import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import {
  CanActivate,
  ExecutionContext,
  Global,
  INestApplication,
  Module,
  ValidationPipe,
} from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import {
  EMPLOYER_DIRECTORY_READER,
  EmployerDirectoryReader,
} from '../src/modules/jobs/application/ports/employer-directory.reader';
import { Job } from '../src/modules/jobs/domain/entities/job.entity';
import {
  JOB_REPOSITORY,
  JobRepository,
  JobSearchCriteria,
} from '../src/modules/jobs/domain/repositories/job.repository';
import { JobStatus } from '../src/modules/jobs/domain/value-objects/job-status.vo';
import { JobsModule } from '../src/modules/jobs/jobs.module';
import { PrismaService } from '../src/shared/infrastructure/persistence/prisma.service';

// In-memory JobRepository implementing the same contract as the real one.
class InMemoryJobRepository implements JobRepository {
  private store = new Map<string, Job>();

  private matching(criteria: JobSearchCriteria): Job[] {
    let list = [...this.store.values()];
    if (criteria.employerId) list = list.filter((j) => j.employerId === criteria.employerId);
    if (criteria.publishedOnly) list = list.filter((j) => j.status === JobStatus.PUBLISHED);
    return list;
  }

  async findById(id: string): Promise<Job | null> {
    return this.store.get(id) ?? null;
  }

  async search(criteria: JobSearchCriteria): Promise<Job[]> {
    return this.matching(criteria);
  }

  async count(criteria: JobSearchCriteria): Promise<number> {
    return this.matching(criteria).length;
  }

  async save(job: Job): Promise<void> {
    this.store.set(job.id, job);
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }
}

// Saved-jobs use-cases inject PrismaService directly; nothing in this suite
// touches the DB, so a bare global stub keeps Nest from opening a connection.
@Global()
@Module({
  providers: [{ provide: PrismaService, useValue: {} }],
  exports: [PrismaService],
})
class PrismaStubModule {}

class FakeEmployerDirectory implements EmployerDirectoryReader {
  async getCompanyNames(ids: string[]): Promise<Map<string, string>> {
    return new Map(ids.map((id) => [id, `Company ${id}`]));
  }
}

// Injects a fixed EMPLOYER user into the request so @CurrentUser/@Roles work.
class FakeAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const ctx =
      context.getType<string>() === 'graphql'
        ? require('@nestjs/graphql').GqlExecutionContext.create(context).getContext().req
        : context.switchToHttp().getRequest();
    ctx.user = { id: 'emp-1', role: 'EMPLOYER' };
    return true;
  }
}

async function gql(app: INestApplication, query: string, variables?: Record<string, unknown>) {
  return request(app.getHttpServer()).post('/graphql').send({ query, variables });
}

describe('Jobs GraphQL flow (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        GraphQLModule.forRoot<ApolloDriverConfig>({
          driver: ApolloDriver,
          autoSchemaFile: join(tmpdir(), `schema-${Date.now()}.gql`),
          sortSchema: true,
          playground: false,
        }),
        PrismaStubModule,
        JobsModule,
      ],
      providers: [{ provide: APP_GUARD, useClass: FakeAuthGuard }],
    })
      .overrideProvider(JOB_REPOSITORY)
      .useClass(InMemoryJobRepository)
      .overrideProvider(EMPLOYER_DIRECTORY_READER)
      .useClass(FakeEmployerDirectory)
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('runs createJob -> publishJob -> jobs -> job(id)', async () => {
    const createRes = await gql(
      app,
      `mutation Create($input: CreateJobInputType!) { createJob(input: $input) }`,
      {
        input: {
          title: 'ICU Nurse',
          description: 'Care for critically ill patients',
          specialization: 'Critical Care',
          employmentType: 'FULL_TIME',
          salaryMin: 100,
          salaryMax: 200,
        },
      },
    );
    expect(createRes.body.errors).toBeUndefined();
    const jobId: string = createRes.body.data.createJob;
    expect(jobId).toEqual(expect.any(String));

    // Before publishing, the public `jobs` query must not return the draft.
    const draftList = await gql(app, `query { jobs { items { id } total } }`);
    expect(draftList.body.data.jobs.items).toEqual([]);
    expect(draftList.body.data.jobs.total).toBe(0);

    const publishRes = await gql(app, `mutation Pub($id: ID!) { publishJob(id: $id) }`, {
      id: jobId,
    });
    expect(publishRes.body.errors).toBeUndefined();
    expect(publishRes.body.data.publishJob).toBe(jobId);

    const list = await gql(
      app,
      `query { jobs { items { id title employerName salaryMin salaryMax } total } }`,
    );
    expect(list.body.data.jobs.items).toHaveLength(1);
    expect(list.body.data.jobs.total).toBe(1);
    expect(list.body.data.jobs.items[0]).toMatchObject({
      id: jobId,
      title: 'ICU Nurse',
      employerName: 'Company emp-1',
      salaryMin: 100,
      salaryMax: 200,
    });

    const detail = await gql(
      app,
      `query Detail($id: ID!) { job(id: $id) { id title description status employerId } }`,
      { id: jobId },
    );
    expect(detail.body.data.job).toMatchObject({
      id: jobId,
      title: 'ICU Nurse',
      status: 'PUBLISHED',
      employerId: 'emp-1',
    });
  });

  it('returns a GraphQL error for an empty title', async () => {
    const res = await gql(
      app,
      `mutation Create($input: CreateJobInputType!) { createJob(input: $input) }`,
      {
        input: {
          title: '',
          description: 'desc',
          specialization: 'ICU',
          employmentType: 'FULL_TIME',
        },
      },
    );
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('returns a GraphQL error for a negative salaryMin', async () => {
    const res = await gql(
      app,
      `mutation Create($input: CreateJobInputType!) { createJob(input: $input) }`,
      {
        input: {
          title: 'Valid',
          description: 'desc',
          specialization: 'ICU',
          employmentType: 'FULL_TIME',
          salaryMin: -5,
          salaryMax: 100,
        },
      },
    );
    expect(res.body.errors).toBeDefined();
  });
});

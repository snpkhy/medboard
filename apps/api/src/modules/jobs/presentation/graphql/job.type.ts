import { Field, GraphQLISODateTime, ID, Int, ObjectType } from '@nestjs/graphql';

// Registration moved to the shared kernel: the users schema exposes the same
// enums, and registering a GraphQL enum name twice throws.
import {
  EmploymentType,
  SalaryPeriod,
  Shift,
} from '../../../../shared/presentation/graphql/work-enums.graphql';

@ObjectType()
export class JobType {
  @Field(() => ID) id!: string;
  @Field() title!: string;
  @Field(() => String, { nullable: true }) employerName?: string | null;
  @Field({ nullable: true }) summary?: string;
  @Field() specialization!: string;
  @Field(() => EmploymentType) employmentType!: EmploymentType;
  @Field(() => Shift, { nullable: true }) shift?: Shift;
  @Field({ nullable: true }) city?: string;
  @Field({ nullable: true }) country?: string;
  @Field() remote!: boolean;
  @Field() urgent!: boolean;
  @Field(() => Int, { nullable: true }) salaryMin?: number;
  @Field(() => Int, { nullable: true }) salaryMax?: number;
  @Field(() => SalaryPeriod) salaryPeriod!: SalaryPeriod;
  @Field() currency!: string;
  @Field(() => GraphQLISODateTime, { nullable: true }) publishedAt?: Date;
}

@ObjectType()
export class JobsPageType {
  @Field(() => [JobType]) items!: JobType[];
  @Field(() => Int) total!: number;
}

@ObjectType()
export class JobDetailType extends JobType {
  @Field() description!: string;
  @Field({ nullable: true }) experience?: string;
  @Field(() => [String]) requirements!: string[];
  @Field(() => [String]) benefits!: string[];
  @Field(() => ID) employerId!: string;
  @Field() status!: string;
  @Field(() => GraphQLISODateTime) createdAt!: Date;
}

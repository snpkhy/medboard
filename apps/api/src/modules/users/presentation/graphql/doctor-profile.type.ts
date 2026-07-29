import { Field, GraphQLISODateTime, ID, Int, ObjectType } from '@nestjs/graphql';

import {
  EmploymentType,
  SalaryPeriod,
  Shift,
} from '../../../../shared/presentation/graphql/work-enums.graphql';

@ObjectType('DoctorProfile')
export class DoctorProfileType {
  @Field(() => ID)
  id!: string;

  @Field()
  specialization!: string;

  @Field(() => Int)
  yearsOfExp!: number;

  @Field(() => String, { nullable: true })
  bio?: string | null;

  @Field(() => String, { nullable: true })
  licenseNumber?: string | null;

  @Field(() => String, { nullable: true })
  city?: string | null;

  @Field(() => String, { nullable: true })
  country?: string | null;

  /*
   * What the doctor is looking for. Empty lists mean "no preference stated".
   *
   * Declared as `${Enum}` literal unions rather than the enum types: resolvers
   * return Prisma rows directly, and Prisma generates its own structurally
   * identical union which TypeScript will not assign to a nominal enum. The
   * `@Field` decorators still take the enum objects, so the GraphQL schema is
   * unaffected.
   */

  @Field(() => [EmploymentType])
  employmentPreferences!: `${EmploymentType}`[];

  @Field(() => [Shift])
  shiftPreferences!: `${Shift}`[];

  @Field()
  openToRemote!: boolean;

  @Field()
  openToRelocation!: boolean;

  @Field(() => Int, { nullable: true })
  desiredSalaryMin?: number | null;

  @Field(() => Int, { nullable: true })
  desiredSalaryMax?: number | null;

  @Field(() => String, { nullable: true })
  desiredSalaryCurrency?: string | null;

  @Field(() => SalaryPeriod, { nullable: true })
  desiredSalaryPeriod?: `${SalaryPeriod}` | null;

  @Field(() => GraphQLISODateTime, { nullable: true })
  availableFrom?: Date | null;

  @Field(() => [String])
  languages!: string[];
}

import { Field, GraphQLISODateTime, ID, Int, ObjectType } from '@nestjs/graphql';

@ObjectType('DoctorSummary')
export class DoctorSummaryType {
  @Field(() => ID)
  userId!: string;

  @Field()
  firstName!: string;

  @Field()
  lastName!: string;

  @Field(() => String, { nullable: true })
  avatarUrl?: string | null;

  @Field()
  specialization!: string;

  @Field(() => Int)
  yearsOfExp!: number;

  @Field(() => String, { nullable: true })
  bio?: string | null;

  @Field(() => String, { nullable: true })
  city?: string | null;

  @Field(() => String, { nullable: true })
  country?: string | null;

  @Field()
  openToRemote!: boolean;

  @Field()
  openToRelocation!: boolean;

  @Field(() => GraphQLISODateTime, { nullable: true })
  availableFrom?: Date | null;
}

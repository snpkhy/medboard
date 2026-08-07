import { Field, InputType, Int } from '@nestjs/graphql';

@InputType('DoctorSearchInput')
export class DoctorSearchInput {
  @Field(() => String, { nullable: true })
  specialization?: string;

  @Field(() => String, { nullable: true })
  city?: string;

  @Field(() => Int, { nullable: true })
  minExperience?: number;

  @Field(() => Boolean, { nullable: true })
  openToRemote?: boolean;

  @Field(() => Boolean, { nullable: true })
  openToRelocation?: boolean;

  @Field(() => Int, { nullable: true, defaultValue: 12 })
  limit?: number;

  @Field(() => Int, { nullable: true, defaultValue: 0 })
  offset?: number;
}

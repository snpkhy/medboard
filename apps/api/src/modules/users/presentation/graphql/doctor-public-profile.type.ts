import { Field, ID, ObjectType } from '@nestjs/graphql';

import { DoctorProfileType } from './doctor-profile.type';

@ObjectType('DoctorPublicProfile')
export class DoctorPublicProfileType {
  @Field(() => ID) userId!: string;
  @Field() firstName!: string;
  @Field() lastName!: string;
  @Field(() => DoctorProfileType, { nullable: true }) profile?: DoctorProfileType | null;
}

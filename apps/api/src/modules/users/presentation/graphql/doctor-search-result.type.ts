import { Field, Int, ObjectType } from '@nestjs/graphql';

import { DoctorSummaryType } from './doctor-summary.type';

@ObjectType('DoctorSearchResult')
export class DoctorSearchResultType {
  @Field(() => [DoctorSummaryType])
  items!: DoctorSummaryType[];

  @Field(() => Int)
  total!: number;
}

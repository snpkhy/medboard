import { Field, ID, InputType } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';

import { CreateJobInputType } from './create-job.input';

@InputType()
export class UpdateJobInputType extends CreateJobInputType {
  @Field(() => ID) @IsUUID() id!: string;
}

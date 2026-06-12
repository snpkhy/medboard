import { Field, ID, InputType } from '@nestjs/graphql';
import { IsString, IsUUID, MaxLength } from 'class-validator';

import { MESSAGE_BODY_MAX_LENGTH } from '../../domain/entities/message.entity';

@InputType()
export class SendMessageInputType {
  @Field(() => ID) @IsUUID() conversationId!: string;
  @Field() @IsString() @MaxLength(MESSAGE_BODY_MAX_LENGTH) body!: string;
}

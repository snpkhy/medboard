import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsString } from 'class-validator';

@InputType()
export class UpdateAvatarInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  base64Image!: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  mimeType!: string;
}

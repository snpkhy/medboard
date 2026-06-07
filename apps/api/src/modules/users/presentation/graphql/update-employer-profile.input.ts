import { Field, InputType } from '@nestjs/graphql';
import { IsOptional, IsString } from 'class-validator';

@InputType()
export class UpdateEmployerProfileInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  companyName?: string;

  // URL shape is validated client-side; keep it permissive here so clearing
  // the field (empty string) does not fail server validation.
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  website?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  city?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  country?: string;
}

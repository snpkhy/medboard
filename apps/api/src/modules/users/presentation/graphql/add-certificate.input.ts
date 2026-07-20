import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { IsBase64, IsDate, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

@InputType()
export class AddCertificateInput {
  @Field() @IsString() @IsNotEmpty() @MaxLength(200) title!: string;
  @Field({ nullable: true }) @IsOptional() @IsString() @MaxLength(200) issuer?: string;
  @Field(() => Date, { nullable: true }) @IsOptional() @Type(() => Date) @IsDate() issuedAt?: Date;
  @Field(() => Date, { nullable: true }) @IsOptional() @Type(() => Date) @IsDate() expiresAt?: Date;
  @Field() @IsString() @IsNotEmpty() @MaxLength(255) fileName!: string;
  @Field() @IsString() @IsNotEmpty() @MaxLength(100) mimeType!: string;
  // Cap the encoded length before decoding — ~10MB of binary is ~13.4M base64
  // chars; 15M leaves headroom while rejecting oversized payloads up front.
  @Field() @IsBase64() @IsNotEmpty() @MaxLength(15_000_000) fileBase64!: string;
}

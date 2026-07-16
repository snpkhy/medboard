import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';

@ObjectType('Certificate')
export class CertificateType {
  @Field(() => ID) id!: string;
  @Field() title!: string;
  @Field(() => String, { nullable: true }) issuer?: string | null;
  @Field(() => GraphQLISODateTime, { nullable: true }) issuedAt?: Date | null;
  @Field(() => GraphQLISODateTime, { nullable: true }) expiresAt?: Date | null;
  @Field() fileName!: string;
  @Field() mimeType!: string;
  @Field() verified!: boolean;
  @Field(() => GraphQLISODateTime) createdAt!: Date;

  /** Internal storage path — resolved to a signed URL by the fileUrl field, never exposed directly. */
  filePath!: string;
}

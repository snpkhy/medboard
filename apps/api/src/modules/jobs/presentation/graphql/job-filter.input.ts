import { Field, InputType, Int, registerEnumType } from '@nestjs/graphql';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import { JobSortOrder } from '../../domain/repositories/job.repository';
import { EmploymentType } from '../../domain/value-objects/employment-type.vo';
import { Shift } from '../../domain/value-objects/shift.vo';

export const JobSortOrderEnum = {
  NEWEST: 'NEWEST',
  SALARY_DESC: 'SALARY_DESC',
  SALARY_ASC: 'SALARY_ASC',
} as const;

registerEnumType(JobSortOrderEnum, { name: 'JobSortOrder' });

@InputType()
export class JobFilterInput {
  @Field({ nullable: true }) @IsOptional() @IsString() @MaxLength(200) query?: string;
  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(120, { each: true })
  specializations?: string[];
  @Field(() => [EmploymentType], { nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsEnum(EmploymentType, { each: true })
  employmentTypes?: EmploymentType[];
  @Field(() => [Shift], { nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsEnum(Shift, { each: true })
  shifts?: Shift[];
  @Field({ nullable: true }) @IsOptional() @IsString() city?: string;
  @Field({ nullable: true }) @IsOptional() @IsString() country?: string;
  @Field({ nullable: true }) @IsOptional() @IsBoolean() remote?: boolean;
  @Field({ nullable: true }) @IsOptional() @IsBoolean() urgent?: boolean;
  @Field(() => Int, { nullable: true }) @IsOptional() @IsInt() @Min(0) salaryMin?: number;
  @Field({ nullable: true }) @IsOptional() @IsString() currency?: string;
  @Field(() => JobSortOrderEnum, { nullable: true })
  @IsOptional()
  @IsEnum(JobSortOrderEnum)
  sort?: JobSortOrder;
  @Field(() => Int, { nullable: true }) @IsOptional() @IsInt() @Min(1) @Max(100) limit?: number;
  @Field(() => Int, { nullable: true }) @IsOptional() @IsInt() @Min(0) offset?: number;
}

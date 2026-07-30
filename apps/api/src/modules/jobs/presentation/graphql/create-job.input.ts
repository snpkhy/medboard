import { Field, InputType, Int } from '@nestjs/graphql';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  Min,
} from 'class-validator';

import { EmploymentType } from '../../domain/value-objects/employment-type.vo';
import { SalaryPeriod } from '../../domain/value-objects/salary-period.vo';
import { Shift } from '../../domain/value-objects/shift.vo';

@InputType()
export class CreateJobInputType {
  @Field() @IsString() @IsNotEmpty() @MaxLength(200) title!: string;
  @Field() @IsString() @IsNotEmpty() @MaxLength(20000) description!: string;
  @Field({ nullable: true }) @IsOptional() @IsString() @MaxLength(500) summary?: string;
  @Field() @IsString() @IsNotEmpty() @MaxLength(120) specialization!: string;
  @Field(() => EmploymentType) @IsEnum(EmploymentType) employmentType!: EmploymentType;
  @Field(() => Shift, { nullable: true }) @IsOptional() @IsEnum(Shift) shift?: Shift;
  @Field({ nullable: true }) @IsOptional() @IsString() @MaxLength(200) experience?: string;
  @Field(() => Int, { nullable: true }) @IsOptional() @IsInt() @Min(0) salaryMin?: number;
  @Field(() => Int, { nullable: true }) @IsOptional() @IsInt() @Min(0) salaryMax?: number;
  @Field(() => SalaryPeriod, { nullable: true })
  @IsOptional()
  @IsEnum(SalaryPeriod)
  salaryPeriod?: SalaryPeriod;
  @Field({ nullable: true }) @IsOptional() @IsString() @Length(3, 3) currency?: string;
  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(500, { each: true })
  requirements?: string[];
  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(500, { each: true })
  benefits?: string[];
  @Field({ nullable: true }) @IsOptional() @IsString() @MaxLength(120) city?: string;
  @Field({ nullable: true }) @IsOptional() @IsString() @MaxLength(120) country?: string;
  @Field({ nullable: true }) @IsOptional() @IsBoolean() remote?: boolean;
  @Field({ nullable: true }) @IsOptional() @IsBoolean() urgent?: boolean;
}

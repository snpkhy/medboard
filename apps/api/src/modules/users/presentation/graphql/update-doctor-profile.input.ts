import { Field, InputType, Int } from '@nestjs/graphql';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';

import {
  EmploymentType,
  SalaryPeriod,
  Shift,
} from '../../../../shared/presentation/graphql/work-enums.graphql';

/** Upper bound on free-form language entries — keeps the row from growing unbounded. */
const MAX_LANGUAGES = 12;

@InputType()
export class UpdateDoctorProfileInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  specialization?: string;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(80)
  yearsOfExp?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  bio?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  licenseNumber?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  city?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  country?: string;

  @Field(() => [EmploymentType], { nullable: true })
  @IsOptional()
  @IsArray()
  @IsEnum(EmploymentType, { each: true })
  employmentPreferences?: EmploymentType[];

  @Field(() => [Shift], { nullable: true })
  @IsOptional()
  @IsArray()
  @IsEnum(Shift, { each: true })
  shiftPreferences?: Shift[];

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  openToRemote?: boolean;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  openToRelocation?: boolean;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  desiredSalaryMin?: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  desiredSalaryMax?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @Length(3, 3)
  desiredSalaryCurrency?: string;

  @Field(() => SalaryPeriod, { nullable: true })
  @IsOptional()
  @IsEnum(SalaryPeriod)
  desiredSalaryPeriod?: SalaryPeriod;

  @Field(() => Date, { nullable: true })
  @IsOptional()
  @IsDate()
  availableFrom?: Date;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_LANGUAGES)
  @IsString({ each: true })
  languages?: string[];
}

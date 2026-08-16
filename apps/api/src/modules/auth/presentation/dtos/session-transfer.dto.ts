import { IsString, IsUUID, MaxLength, IsNotEmpty, IsOptional } from 'class-validator';

export class SessionTransferDto {
  @IsUUID()
  @IsNotEmpty()
  deviceId!: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(4096)
  refreshToken?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(4096)
  accessToken?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4096)
  code?: string;
}

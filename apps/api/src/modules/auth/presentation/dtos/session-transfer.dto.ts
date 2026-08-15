import { IsString, IsUUID, MaxLength, IsNotEmpty } from 'class-validator';

export class SessionTransferDto {
  @IsUUID()
  @IsNotEmpty()
  deviceId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(4096)
  refreshToken!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(4096)
  accessToken!: string;
}

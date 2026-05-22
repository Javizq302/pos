import { IsString, MinLength, IsEnum, IsBoolean, IsOptional } from 'class-validator';
import { Role } from '@prisma/client';

export class UpdateBackofficeUserDto {
  @IsString()
  @MinLength(3)
  @IsOptional()
  username?: string;

  @IsString()
  @MinLength(4)
  @IsOptional()
  password?: string;

  @IsEnum(Role)
  @IsOptional()
  role?: Role;

  @IsBoolean()
  @IsOptional()
  active?: boolean;
}

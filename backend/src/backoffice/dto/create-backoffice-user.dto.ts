import { IsString, MinLength, IsEnum } from 'class-validator';
import { Role } from '@prisma/client';

export class CreateBackofficeUserDto {
  @IsString()
  @MinLength(3)
  username: string;

  @IsString()
  @MinLength(4)
  password: string;

  @IsEnum(Role)
  role: Role;
}

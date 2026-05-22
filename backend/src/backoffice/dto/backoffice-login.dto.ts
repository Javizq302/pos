import { IsString } from 'class-validator';

export class BackofficeLoginDto {
  @IsString()
  password: string;
}

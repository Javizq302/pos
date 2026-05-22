import { IsNumber, Min } from 'class-validator';

export class CloseCashDto {
  @IsNumber()
  @Min(0)
  countedCash: number;
}

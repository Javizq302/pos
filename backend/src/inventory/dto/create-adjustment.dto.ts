import { IsNumber, IsEnum, IsOptional, IsString } from 'class-validator';
import { AdjustmentType } from '@prisma/client';

export class CreateAdjustmentDto {
  @IsNumber()
  productId: number;

  @IsEnum(AdjustmentType)
  type: AdjustmentType;

  @IsNumber()
  quantity: number;

  @IsString()
  @IsOptional()
  reason?: string;
}

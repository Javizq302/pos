import { IsString, IsOptional, Matches } from 'class-validator';

export class UpdateSettingsDto {
  @IsString()
  @IsOptional()
  businessName?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  rnc?: string;

  @IsString()
  @IsOptional()
  logoUrl?: string;

  @IsString()
  @IsOptional()
  @Matches(/^#[0-9A-Fa-f]{6}$/, { message: 'primaryColor must be a valid hex color (e.g. #1E40AF)' })
  primaryColor?: string;

  @IsString()
  @IsOptional()
  receiptFooter?: string;

  @IsString()
  @IsOptional()
  currencySymbol?: string;
}

import { IsBoolean, IsOptional, IsString, Matches } from 'class-validator';

export class UpdateModulesDto {
  // Branding
  @IsString()
  @IsOptional()
  businessName?: string;

  @IsString()
  @IsOptional()
  @Matches(/^#[0-9A-Fa-f]{6}$/, { message: 'primaryColor must be a valid hex color' })
  primaryColor?: string;

  @IsString()
  @IsOptional()
  currencySymbol?: string;

  // Modules
  @IsBoolean()
  @IsOptional()
  modulePos?: boolean;

  @IsBoolean()
  @IsOptional()
  moduleDashboard?: boolean;

  @IsBoolean()
  @IsOptional()
  moduleSuppliers?: boolean;

  @IsBoolean()
  @IsOptional()
  moduleStockEntries?: boolean;

  @IsBoolean()
  @IsOptional()
  moduleAdjustments?: boolean;

  @IsBoolean()
  @IsOptional()
  moduleReportSales?: boolean;

  @IsBoolean()
  @IsOptional()
  moduleReportInventory?: boolean;

  @IsBoolean()
  @IsOptional()
  moduleDirectStockEdit?: boolean;

  @IsBoolean()
  @IsOptional()
  moduleDiscounts?: boolean;
}

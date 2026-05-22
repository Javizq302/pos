import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
import { SalesModule } from './sales/sales.module';
import { InventoryModule } from './inventory/inventory.module';
import { ReportsModule } from './reports/reports.module';
import { SettingsModule } from './settings/settings.module';
import { CashRegisterModule } from './cash-register/cash-register.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { BackofficeModule } from './backoffice/backoffice.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    ProductsModule,
    SuppliersModule,
    SalesModule,
    InventoryModule,
    ReportsModule,
    SettingsModule,
    CashRegisterModule,
    BackofficeModule,
  ],
})
export class AppModule {}

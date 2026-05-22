import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('sales')
  salesByPeriod(@Query('from') from: string, @Query('to') to: string) {
    const fromDate = new Date(from + 'T00:00:00');
    const toDate = new Date(to + 'T23:59:59.999');
    return this.reportsService.salesByPeriod(fromDate, toDate);
  }

  @Get('top-products')
  topProducts(
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('limit') limit?: string,
  ) {
    const fromDate = new Date(from + 'T00:00:00');
    const toDate = new Date(to + 'T23:59:59.999');
    return this.reportsService.topProducts(
      fromDate,
      toDate,
      limit ? parseInt(limit) : 10,
    );
  }

  @Get('dashboard')
  dashboard() {
    return this.reportsService.dashboard();
  }

  @Get('inventory-valuation')
  inventoryValuation() {
    return this.reportsService.inventoryValuation();
  }
}

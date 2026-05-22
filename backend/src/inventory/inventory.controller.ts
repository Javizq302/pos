import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { CreateStockEntryDto } from './dto/create-stock-entry.dto';
import { CreateAdjustmentDto } from './dto/create-adjustment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Post('entries')
  createEntry(
    @Body() dto: CreateStockEntryDto,
    @CurrentUser() user: { id: number },
  ) {
    return this.inventoryService.createEntry(dto, user.id);
  }

  @Get('entries')
  findEntries() {
    return this.inventoryService.findEntries();
  }

  @Post('adjustments')
  createAdjustment(
    @Body() dto: CreateAdjustmentDto,
    @CurrentUser() user: { id: number },
  ) {
    return this.inventoryService.createAdjustment(dto, user.id);
  }

  @Get('adjustments')
  findAdjustments() {
    return this.inventoryService.findAdjustments();
  }
}

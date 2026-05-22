import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStockEntryDto } from './dto/create-stock-entry.dto';
import { CreateAdjustmentDto } from './dto/create-adjustment.dto';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async createEntry(dto: CreateStockEntryDto, userId: number) {
    return this.prisma.$transaction(async (tx) => {
      const entry = await tx.stockEntry.create({
        data: {
          supplierId: dto.supplierId,
          userId,
          totalCost: dto.totalCost,
          notes: dto.notes,
          items: {
            create: dto.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitCost: item.unitCost,
            })),
          },
        },
        include: { items: true },
      });

      for (const item of dto.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }

      return entry;
    });
  }

  async createAdjustment(dto: CreateAdjustmentDto, userId: number) {
    return this.prisma.$transaction(async (tx) => {
      const adjustment = await tx.stockAdjustment.create({
        data: {
          productId: dto.productId,
          type: dto.type,
          quantity: dto.quantity,
          reason: dto.reason,
          userId,
        },
      });

      await tx.product.update({
        where: { id: dto.productId },
        data: { stock: { increment: dto.quantity } },
      });

      return adjustment;
    });
  }

  findEntries() {
    return this.prisma.stockEntry.findMany({
      include: { items: { include: { product: true } }, supplier: true, user: { select: { username: true } } },
      orderBy: { date: 'desc' },
    });
  }

  findAdjustments() {
    return this.prisma.stockAdjustment.findMany({
      include: { product: true, user: { select: { username: true } } },
      orderBy: { date: 'desc' },
    });
  }
}

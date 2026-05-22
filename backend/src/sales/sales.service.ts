import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-sale.dto';

@Injectable()
export class SalesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateSaleDto, userId: number) {
    return this.prisma.$transaction(async (tx) => {
      const sale = await tx.sale.create({
        data: {
          userId,
          subtotal: dto.subtotal,
          discount: dto.discount || 0,
          total: dto.total,
          items: {
            create: dto.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              lineDiscount: item.lineDiscount || 0,
              subtotal: item.subtotal,
            })),
          },
          payments: {
            create: dto.payments.map((p) => ({
              method: p.method,
              amount: p.amount,
            })),
          },
        },
        include: { items: true, payments: true },
      });

      // Decrement stock for each sold item
      for (const item of dto.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return sale;
    });
  }

  findAll(from?: Date, to?: Date) {
    const where: any = { status: 'ACTIVE' };
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = from;
      if (to) where.date.lte = to;
    }
    return this.prisma.sale.findMany({
      where,
      include: { items: { include: { product: true } }, payments: true, user: { select: { username: true } } },
      orderBy: { date: 'desc' },
    });
  }

  async findOne(id: number) {
    const sale = await this.prisma.sale.findUnique({
      where: { id },
      include: { items: { include: { product: true } }, payments: true, user: { select: { username: true } } },
    });
    if (!sale) throw new NotFoundException('Venta no encontrada');
    return sale;
  }

  async void(id: number, userId: number, userRole: string) {
    if (userRole !== 'ADMIN') {
      throw new ForbiddenException('Solo Admin puede anular ventas');
    }

    const sale = await this.findOne(id);
    if (sale.status === 'VOIDED') {
      throw new ForbiddenException('La venta ya esta anulada');
    }

    return this.prisma.$transaction(async (tx) => {
      // Restore stock on void
      for (const item of sale.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }

      return tx.sale.update({
        where: { id },
        data: { status: 'VOIDED', voidedBy: userId, voidedAt: new Date() },
      });
    });
  }
}

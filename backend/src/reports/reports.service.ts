import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async salesByPeriod(from: Date, to: Date) {
    return this.prisma.sale.findMany({
      where: { status: 'ACTIVE', date: { gte: from, lte: to } },
      include: {
        items: { include: { product: true } },
        payments: true,
        user: { select: { username: true } },
      },
      orderBy: { date: 'desc' },
    });
  }

  async topProducts(from: Date, to: Date, limit = 10) {
    return this.prisma.saleItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true, subtotal: true },
      where: { sale: { status: 'ACTIVE', date: { gte: from, lte: to } } },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit,
    });
  }

  async dashboard() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    // Today's sales
    const todaySales = await this.prisma.sale.findMany({
      where: { status: 'ACTIVE', date: { gte: todayStart, lte: todayEnd } },
      include: {
        items: { include: { product: { select: { cost: true } } } },
        payments: true,
        user: { select: { username: true } },
      },
      orderBy: { date: 'desc' },
    });

    const salesTotalAmount = todaySales.reduce((sum, s) => sum + Number(s.total), 0);
    const salesTotalCost = todaySales.reduce(
      (sum, s) =>
        sum + s.items.reduce((iSum, item) => iSum + Number(item.product.cost) * item.quantity, 0),
      0,
    );
    const todayProfit = salesTotalAmount - salesTotalCost;

    // Top 5 products today
    const topProducts = await this.prisma.saleItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true, subtotal: true },
      where: { sale: { status: 'ACTIVE', date: { gte: todayStart, lte: todayEnd } } },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    });

    // Enrich top products with names
    const topProductIds = topProducts.map((tp) => tp.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: topProductIds } },
      select: { id: true, name: true },
    });
    const productMap = Object.fromEntries(products.map((p) => [p.id, p.name]));

    const topProductsEnriched = topProducts.map((tp) => ({
      productId: tp.productId,
      name: productMap[tp.productId] || 'Desconocido',
      quantity: tp._sum.quantity || 0,
      total: tp._sum.subtotal || 0,
    }));

    // Low stock products
    const lowStock = await this.prisma.product.findMany({
      where: { active: true, stock: { lte: this.prisma.product.fields?.stockMin as any } },
      select: { id: true, name: true, stock: true, stockMin: true },
      orderBy: { stock: 'asc' },
    });

    // Use raw query for low stock comparison
    const lowStockProducts = await this.prisma.$queryRaw<
      { id: number; name: string; stock: number; stock_min: number }[]
    >`SELECT id, name, stock, stock_min FROM products WHERE active = true AND stock <= stock_min ORDER BY stock ASC`;

    // Open cash session
    const openSession = await this.prisma.cashRegisterSession.findFirst({
      where: { closedAt: null },
      include: { user: { select: { username: true } } },
    });

    // Last 5 sales
    const recentSales = todaySales.slice(0, 5).map((s) => ({
      id: s.id,
      date: s.date,
      total: s.total,
      username: s.user.username,
      itemCount: s.items.length,
    }));

    return {
      today: {
        salesCount: todaySales.length,
        salesTotal: salesTotalAmount,
        profit: todayProfit,
      },
      topProducts: topProductsEnriched,
      lowStockProducts: lowStockProducts.map((p) => ({
        id: p.id,
        name: p.name,
        stock: p.stock,
        stockMin: p.stock_min,
      })),
      cashSession: openSession
        ? { username: openSession.user.username, openedAt: openSession.openedAt }
        : null,
      recentSales,
    };
  }

  async inventoryValuation() {
    return this.prisma.product.findMany({
      where: { active: true },
      select: {
        id: true,
        name: true,
        barcode: true,
        category: true,
        stock: true,
        stockMin: true,
        cost: true,
        price: true,
      },
      orderBy: { category: 'asc' },
    });
  }
}

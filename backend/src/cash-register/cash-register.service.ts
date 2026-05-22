import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OpenCashDto } from './dto/open-cash.dto';
import { CloseCashDto } from './dto/close-cash.dto';

@Injectable()
export class CashRegisterService {
  constructor(private prisma: PrismaService) {}

  async open(dto: OpenCashDto, userId: number) {
    const activeSession = await this.prisma.cashRegisterSession.findFirst({
      where: { userId, closedAt: null },
    });
    if (activeSession) {
      throw new BadRequestException('Ya tienes una caja abierta');
    }

    return this.prisma.cashRegisterSession.create({
      data: { userId, openingAmount: dto.openingAmount },
    });
  }

  async close(dto: CloseCashDto, userId: number) {
    const session = await this.prisma.cashRegisterSession.findFirst({
      where: { userId, closedAt: null },
    });
    if (!session) {
      throw new BadRequestException('No tienes una caja abierta');
    }

    // Calculate expected cash: opening amount + cash sales during session
    const cashSales = await this.prisma.salePayment.aggregate({
      _sum: { amount: true },
      where: {
        method: 'EFECTIVO',
        sale: {
          userId,
          status: 'ACTIVE',
          date: { gte: session.openedAt },
        },
      },
    });

    const expectedCash =
      Number(session.openingAmount) + Number(cashSales._sum.amount || 0);
    const difference = dto.countedCash - expectedCash;

    return this.prisma.cashRegisterSession.update({
      where: { id: session.id },
      data: {
        closedAt: new Date(),
        expectedCash,
        countedCash: dto.countedCash,
        difference,
      },
    });
  }

  activeSession(userId: number) {
    return this.prisma.cashRegisterSession.findFirst({
      where: { userId, closedAt: null },
    });
  }

  anyOpenSession() {
    return this.prisma.cashRegisterSession.findFirst({
      where: { closedAt: null },
      include: { user: { select: { username: true } } },
    });
  }
}

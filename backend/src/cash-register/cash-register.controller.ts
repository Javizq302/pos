import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { CashRegisterService } from './cash-register.service';
import { OpenCashDto } from './dto/open-cash.dto';
import { CloseCashDto } from './dto/close-cash.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('cash-register')
@UseGuards(JwtAuthGuard)
export class CashRegisterController {
  constructor(private cashRegisterService: CashRegisterService) {}

  @Post('open')
  open(
    @Body() dto: OpenCashDto,
    @CurrentUser() user: { id: number },
  ) {
    return this.cashRegisterService.open(dto, user.id);
  }

  @Post('close')
  close(
    @Body() dto: CloseCashDto,
    @CurrentUser() user: { id: number },
  ) {
    return this.cashRegisterService.close(dto, user.id);
  }

  @Get('active')
  activeSession(@CurrentUser() user: { id: number }) {
    return this.cashRegisterService.activeSession(user.id);
  }

  @Get('any-open')
  anyOpenSession() {
    return this.cashRegisterService.anyOpenSession();
  }
}

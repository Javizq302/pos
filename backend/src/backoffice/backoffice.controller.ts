import {
  Controller,
  Post,
  Put,
  Get,
  Body,
  Param,
  ParseIntPipe,
  UnauthorizedException,
  ConflictException,
  Headers,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { BackofficeLoginDto } from './dto/backoffice-login.dto';
import { UpdateModulesDto } from './dto/update-modules.dto';
import { CreateBackofficeUserDto } from './dto/create-backoffice-user.dto';
import { UpdateBackofficeUserDto } from './dto/update-backoffice-user.dto';

const BACKOFFICE_PASSWORD = process.env.BACKOFFICE_PASSWORD || 'superadmin2024';

@Controller('backoffice')
export class BackofficeController {
  constructor(private prisma: PrismaService) {}

  @Post('login')
  login(@Body() dto: BackofficeLoginDto) {
    if (dto.password !== BACKOFFICE_PASSWORD) {
      throw new UnauthorizedException('Contraseña incorrecta');
    }
    const token = Buffer.from(
      `backoffice:${Date.now()}:${BACKOFFICE_PASSWORD}`,
    ).toString('base64');
    return { backoffice_token: token };
  }

  // --- Settings ---

  @Get('settings')
  async getSettings(@Headers('x-backoffice-token') token: string) {
    this.validateToken(token);
    const settings = await this.prisma.settings.findUnique({
      where: { id: 1 },
    });
    return {
      businessName: settings?.businessName ?? 'Mi Negocio',
      primaryColor: settings?.primaryColor ?? '#1E40AF',
      currencySymbol: settings?.currencySymbol ?? 'RD$',
      modulePos: settings?.modulePos ?? true,
      moduleDashboard: settings?.moduleDashboard ?? true,
      moduleSuppliers: settings?.moduleSuppliers ?? true,
      moduleStockEntries: settings?.moduleStockEntries ?? true,
      moduleAdjustments: settings?.moduleAdjustments ?? true,
      moduleReportSales: settings?.moduleReportSales ?? true,
      moduleReportInventory: settings?.moduleReportInventory ?? true,
      moduleDirectStockEdit: settings?.moduleDirectStockEdit ?? true,
      moduleDiscounts: settings?.moduleDiscounts ?? false,
    };
  }

  @Put('settings')
  async updateSettings(
    @Headers('x-backoffice-token') token: string,
    @Body() dto: UpdateModulesDto,
  ) {
    this.validateToken(token);
    return this.prisma.settings.update({
      where: { id: 1 },
      data: dto,
    });
  }

  // --- Users ---

  @Get('users')
  async getUsers(@Headers('x-backoffice-token') token: string) {
    this.validateToken(token);
    return this.prisma.user.findMany({
      select: { id: true, username: true, role: true, active: true, createdAt: true },
      orderBy: { id: 'asc' },
    });
  }

  @Post('users')
  async createUser(
    @Headers('x-backoffice-token') token: string,
    @Body() dto: CreateBackofficeUserDto,
  ) {
    this.validateToken(token);
    const exists = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });
    if (exists) {
      throw new ConflictException('El usuario ya existe');
    }
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { username: dto.username, passwordHash: hash, role: dto.role },
    });
    return { id: user.id, username: user.username, role: user.role, active: user.active };
  }

  @Put('users/:id')
  async updateUser(
    @Headers('x-backoffice-token') token: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBackofficeUserDto,
  ) {
    this.validateToken(token);
    const data: any = {};
    if (dto.username) data.username = dto.username;
    if (dto.role) data.role = dto.role;
    if (dto.active !== undefined) data.active = dto.active;
    if (dto.password) data.passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.update({
      where: { id },
      data,
    });
    return { id: user.id, username: user.username, role: user.role, active: user.active };
  }

  // --- Token validation ---

  private validateToken(token: string) {
    if (!token) {
      throw new UnauthorizedException('Token requerido');
    }
    try {
      const decoded = Buffer.from(token, 'base64').toString();
      const [prefix, , password] = decoded.split(':');
      if (prefix !== 'backoffice' || password !== BACKOFFICE_PASSWORD) {
        throw new Error();
      }
    } catch {
      throw new UnauthorizedException('Token invalido');
    }
  }
}

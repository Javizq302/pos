import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async get() {
    let settings = await this.prisma.settings.findUnique({ where: { id: 1 } });
    if (!settings) {
      settings = await this.prisma.settings.create({ data: {} });
    }
    return settings;
  }

  async getPublic() {
    const settings = await this.get();
    return {
      businessName: settings.businessName,
      logoUrl: settings.logoUrl,
      primaryColor: settings.primaryColor,
    };
  }

  async update(dto: UpdateSettingsDto) {
    return this.prisma.settings.upsert({
      where: { id: 1 },
      update: dto,
      create: dto,
    });
  }
}

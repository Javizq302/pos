import { Module } from '@nestjs/common';
import { BackofficeController } from './backoffice.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [BackofficeController],
})
export class BackofficeModule {}

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  findAll(search?: string) {
    const where: any = { active: true };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search } },
      ];
    }
    return this.prisma.product.findMany({ where, orderBy: { name: 'asc' } });
  }

  async findByBarcode(barcode: string) {
    const product = await this.prisma.product.findUnique({
      where: { barcode },
    });
    if (!product || !product.active) {
      throw new NotFoundException('Producto no encontrado');
    }
    return product;
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException('Producto no encontrado');
    return product;
  }

  create(dto: CreateProductDto) {
    const data = {
      ...dto,
      expirationDate: dto.expirationDate ? new Date(dto.expirationDate) : undefined,
    };
    return this.prisma.product.create({ data });
  }

  async update(id: number, dto: UpdateProductDto) {
    await this.findOne(id);
    const data = {
      ...dto,
      expirationDate: dto.expirationDate ? new Date(dto.expirationDate) : undefined,
    };
    return this.prisma.product.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.product.update({
      where: { id },
      data: { active: false },
    });
  }

  findLowStock() {
    return this.prisma.$queryRaw`
      SELECT * FROM products
      WHERE active = true AND stock <= stock_min
      ORDER BY stock ASC
    `;
  }
}

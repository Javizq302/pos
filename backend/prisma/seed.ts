import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Create default admin user
  const adminExists = await prisma.user.findUnique({
    where: { username: 'admin' },
  });

  if (!adminExists) {
    const hash = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
      data: {
        username: 'admin',
        passwordHash: hash,
        role: 'ADMIN',
      },
    });
    console.log('Admin user created (admin / admin123)');
  }

  // Create default cashier user
  const cashierExists = await prisma.user.findUnique({
    where: { username: 'caja' },
  });

  if (!cashierExists) {
    const hash = await bcrypt.hash('caja123', 10);
    await prisma.user.create({
      data: {
        username: 'caja',
        passwordHash: hash,
        role: 'CAJERO',
      },
    });
    console.log('Cashier user created (caja / caja123)');
  }

  // Create initial settings with default branding
  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      businessName: process.env.DEFAULT_BUSINESS_NAME || 'Mi Negocio',
      primaryColor: process.env.DEFAULT_PRIMARY_COLOR || '#1E40AF',
      receiptFooter: 'Gracias por su compra',
      currencySymbol: 'RD$',
    },
  });
  console.log('Initial settings created');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

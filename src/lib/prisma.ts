import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

if (process.env.NODE_ENV === 'production' && process.env.DATABASE_URL === 'file:/tmp/dev.db') {
  const targetDb = '/tmp/dev.db';
  if (!fs.existsSync(targetDb)) {
    const snapshot = path.join(process.cwd(), 'prisma', 'seed-snapshot.sqlite');
    if (fs.existsSync(snapshot)) {
      fs.copyFileSync(snapshot, targetDb);
    }
  }
}

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
export default prisma;


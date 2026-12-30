import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client.js';

const connectionString = process.env['DATABASE_URL'];
if (!connectionString) throw new Error('DATABASE_URL is required');
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const cachedClient = process.env['NODE_ENV'] === 'production' ? undefined : globalForPrisma.prisma;
export const prisma = cachedClient ?? new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});
if (process.env['NODE_ENV'] !== 'production') globalForPrisma.prisma = prisma;

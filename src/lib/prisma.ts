import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createPrismaClient() {
  // Adapter — «переводчик» между Prisma и драйвером pg, который ходит в Postgres.
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

// globalThis — глобальный объект Node.js. Он переживает hot reload,
// а обычные переменные модуля при каждом сохранении файла создаются заново.
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

// Берём уже созданный клиент, а если его нет — создаём.
export const prisma = globalForPrisma.prisma ?? createPrismaClient();

// Запоминаем клиент только в разработке: иначе каждый hot reload открывал бы
// новые соединения, и база упёрлась бы в их лимит. В production hot reload нет.
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

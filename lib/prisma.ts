import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaPool?: Pool;
};

function createConfiguredPrisma(connectionString: string): PrismaClient {
  const pool =
    globalForPrisma.prismaPool ??
    new Pool({
      connectionString,
      max: 1,
      ssl: {
        rejectUnauthorized: false,
      },
    });

  const adapter = new PrismaPg(pool);
  const client = globalForPrisma.prisma ?? new PrismaClient({ adapter });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
    globalForPrisma.prismaPool = pool;
  }

  return client;
}

const connectionString = process.env.DATABASE_URL;

// Next.js imports server modules during build, even for dynamic routes. The
// standalone public demo must build without a private database credential.
// With no connection string, never create a Pool or client: any actual Prisma
// operation still fails explicitly instead of silently returning mock records.
export const prisma = connectionString
  ? createConfiguredPrisma(connectionString)
  : new Proxy({} as PrismaClient, {
      get(_target, property) {
        if (property === "then" || typeof property === "symbol") return undefined;
        throw new Error("Missing DATABASE_URL for Prisma runtime.");
      },
    });

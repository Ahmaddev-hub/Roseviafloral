import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

/**
 * True when DATABASE_URL points at Postgres (Neon etc.), false for the local SQLite file.
 * The few Postgres-only features (row locks, case-insensitive search mode) are used only when it's true,
 * so moving to Postgres later needs only the schema provider and DATABASE_URL changed.
 */
export const IS_POSTGRES = /^postgres(ql)?:\/\//.test(process.env.DATABASE_URL ?? "");

/** "Contains this text", ignoring upper and lower case. SQLite already ignores case for English letters. */
export function textMatch(term: string) {
  return (IS_POSTGRES ? { contains: term, mode: "insensitive" } : { contains: term }) as { contains: string };
}

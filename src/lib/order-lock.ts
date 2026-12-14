import "server-only";
import type { Prisma } from "@prisma/client";
import { IS_POSTGRES } from "./db";

export const ORDER_TX = { maxWait: 10_000, timeout: 20_000 };

/** Orders are saved one at a time, so two can't take the same number. Released when the transaction ends.
 *  SQLite already lets only one write transaction run at a time, so it needs no lock. */
export async function lockOrders(tx: Prisma.TransactionClient) {
  if (IS_POSTGRES) await tx.$executeRaw`SELECT pg_advisory_xact_lock(424201)`;
}

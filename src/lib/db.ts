import "server-only";
import path from "node:path";
import { copyFileSync, existsSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
// web (HTTP) client — the native transport's executeMultiple/batch 400s against
// Turso, and Prisma transactions go through batch; HTTP is also native-binary-free
import { createClient } from "@libsql/client/web";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * Turso (libSQL) first, seeded SQLite file as fallback.
 *
 * - Production (Vercel): TURSO_DATABASE_URL (+ TURSO_AUTH_TOKEN) set → all data
 *   goes to the hosted Turso database through the @prisma/adapter-libsql driver
 *   adapter — no local database file needed on the read-only serverless filesystem.
 * - Local dev / fallback: the seeded prisma/dev.db. On serverless, Prisma's
 *   schema-relative path and the read-only filesystem break file access, so the
 *   traced file is copied to /tmp once per instance and the client points at that
 *   absolute path (dev.db and the engines are traced into every bundle — see
 *   next.config.mjs).
 */
function createDatabaseClient(): PrismaClient {
  const tursoUrl = process.env.TURSO_DATABASE_URL;
  if (tursoUrl) {
    const libsql = createClient({
      url: tursoUrl,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    return new PrismaClient({ adapter: new PrismaLibSQL(libsql) });
  }

  const onServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
  const fileUrl = onServerless
    ? serverlessFileUrl()
    : process.env.DATABASE_URL ?? "file:./dev.db";
  return new PrismaClient({ datasourceUrl: fileUrl });
}

function serverlessFileUrl(): string {
  const src = path.join(process.cwd(), "prisma", "dev.db");
  const dst = path.join("/tmp", "wasa-digital.db");
  try {
    if (!existsSync(dst) && existsSync(src)) copyFileSync(src, dst);
  } catch {
    // fall through — the client reports a clear error if the copy failed
  }
  return `file:${dst}`;
}

export const db = globalForPrisma.prisma ?? createDatabaseClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

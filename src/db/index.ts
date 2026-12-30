import mysql from "mysql2/promise";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  pool: mysql.Pool | undefined;
  db: MySql2Database<typeof schema> | undefined;
};

export function getPool(): mysql.Pool {
  if (!globalForDb.pool) {
    globalForDb.pool = mysql.createPool({
      host: process.env.TIDB_HOST,
      port: Number(process.env.TIDB_PORT ?? 4000),
      user: process.env.TIDB_USER,
      password: process.env.TIDB_PASSWORD,
      database: process.env.TIDB_DATABASE ?? "kindy",
      ssl: {
        minVersion: "TLSv1.2",
        rejectUnauthorized: true,
      },
      waitForConnections: true,
      connectionLimit: 5,
      maxIdle: 2,
      idleTimeout: 30000,
      connectTimeout: 20000,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
    });
  }
  return globalForDb.pool;
}

const TRANSIENT_DB_CODES = new Set([
  "ETIMEDOUT",
  "ECONNRESET",
  "ECONNREFUSED",
  "PROTOCOL_CONNECTION_LOST",
  "EPIPE",
  "ER_NET_READ_INTERRUPTED",
  "ER_NET_WRITE_INTERRUPTED",
]);

function isTransientDbError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const obj = err as { code?: unknown; cause?: unknown; message?: unknown };
  if (typeof obj.code === "string" && TRANSIENT_DB_CODES.has(obj.code)) {
    return true;
  }
  if (
    typeof obj.message === "string" &&
    (obj.message.includes("ETIMEDOUT") ||
      obj.message.includes("ECONNRESET") ||
      obj.message.includes("Connection lost"))
  ) {
    return true;
  }
  return obj.cause ? isTransientDbError(obj.cause) : false;
}

/** Retries once with a fresh connection pool when TiDB Serverless closes an idle socket or cold-starts. */
export async function withDbRetry<T>(
  operation: () => Promise<T>,
  retries = 1
): Promise<T> {
  try {
    return await operation();
  } catch (err) {
    if (retries <= 0 || !isTransientDbError(err)) {
      throw err;
    }
    const stalePool = globalForDb.pool;
    globalForDb.pool = undefined;
    globalForDb.db = undefined;
    if (stalePool) {
      void stalePool.end().catch(() => {});
    }
    return withDbRetry(operation, retries - 1);
  }
}

export function getDb(): MySql2Database<typeof schema> {
  if (!globalForDb.db) {
    globalForDb.db = drizzle(getPool(), { schema, mode: "default" });
  }
  return globalForDb.db;
}

export const pool = new Proxy({} as mysql.Pool, {
  get(_target, prop) {
    const instance = getPool();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export const db = new Proxy({} as MySql2Database<typeof schema>, {
  get(_target, prop) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

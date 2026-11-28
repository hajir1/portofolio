import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

const sql = hasDatabaseUrl() ? neon(process.env.DATABASE_URL!) : null;

export const db = sql ? drizzle(sql, { schema }) : null;

export function requireDb() {
  if (!db) {
    throw new Error(
      "DATABASE_URL belum dikonfigurasi. Tambahkan connection string Neon PostgreSQL di environment variable."
    );
  }
  return db;
}

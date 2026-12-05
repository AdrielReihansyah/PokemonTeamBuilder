import { Pool } from "pg";

/**
 * Skema tabel relasional PostgreSQL.
 * Dijalankan otomatis saat server pertama kali mengakses database.
 */
const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    name VARCHAR(40) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    avatar_url TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT NOT NULL DEFAULT '';

  CREATE TABLE IF NOT EXISTS teams (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(40) NOT NULL,
    description VARCHAR(160) NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS team_members (
    id UUID PRIMARY KEY,
    team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    pokemon_id INTEGER NOT NULL CHECK (pokemon_id > 0),
    name VARCHAR(100) NOT NULL,
    nickname VARCHAR(30) NOT NULL DEFAULT '',
    role VARCHAR(20) NOT NULL CHECK (role IN ('attacker', 'defender', 'speedster', 'support', 'tank')),
    notes VARCHAR(280) NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_teams_user_id ON teams(user_id);
  CREATE INDEX IF NOT EXISTS idx_team_members_team_id ON team_members(team_id);
`;

const SCHEMA_VERSION = 2;

/**
 * Membuat instance pg.Pool dari environment variable DATABASE_URL.
 * Mengaktifkan SSL otomatis jika host bukan localhost (dibutuhkan saat deploy di Vercel + Neon/Supabase).
 */
function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL belum diatur di environment (.env.local atau Vercel Env)");
  }
  const isLocal = connectionString.includes("localhost") || connectionString.includes("127.0.0.1");
  return new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });
}

/** Mengembalikan pool koneksi PostgreSQL tunggal (singleton) agar tidak boros koneksi. */
export function getPool() {
  return (globalThis.__pgPool ??= createPool());
}

/** Memastikan tabel dan kolom database sudah terbuat sebelum query dijalankan. */
export async function ensureSchema() {
  if (globalThis.__pgSchemaVersion !== SCHEMA_VERSION || !globalThis.__pgSchemaPromise) {
    globalThis.__pgSchemaVersion = SCHEMA_VERSION;
    globalThis.__pgSchemaPromise = getPool()
      .query(SCHEMA_SQL)
      .catch((error) => {
        globalThis.__pgSchemaPromise = undefined;
        throw error;
      });
  }
  return globalThis.__pgSchemaPromise;
}

/** Menjalankan query SQL berparameter ($1, $2, ...) untuk mencegah SQL Injection. */
export async function query(text, params = []) {
  await ensureSchema();
  return getPool().query(text, params);
}

/**
 * Membungkus beberapa operasi SQL dalam satu transaksi atomik (BEGIN -> COMMIT / ROLLBACK).
 * Menjamin integritas data jika terjadi error di tengah proses.
 */
export async function withTransaction(callback) {
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

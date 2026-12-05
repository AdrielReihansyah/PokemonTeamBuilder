import { query } from "./db.js";

/** Mengubah baris tabel PostgreSQL (snake_case) menjadi objek user JS (camelCase). */
function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatarUrl: row.avatar_url ?? "",
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}

/** Menghapus field sensitif (passwordHash) sebelum data user dikirim ke browser. */
export function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl ?? "",
  };
}

/** Mencari satu user berdasarkan email (dipakai saat login). */
export async function findUserByEmail(email) {
  const { rows } = await query(
    "SELECT id, name, email, avatar_url, password_hash, created_at FROM users WHERE email = $1 LIMIT 1",
    [email],
  );
  return mapUser(rows[0]);
}

/** Mencari satu user berdasarkan ID (dipakai untuk memuat profil terbaru). */
export async function findUserById(id) {
  const { rows } = await query(
    "SELECT id, name, email, avatar_url, password_hash, created_at FROM users WHERE id = $1 LIMIT 1",
    [id],
  );
  return mapUser(rows[0]);
}

/** Mendaftarkan user baru ke PostgreSQL; menangani error kode 23505 jika email sudah terpakai. */
export async function createUser({ name, email, passwordHash }) {
  const id = crypto.randomUUID();
  try {
    const { rows } = await query(
      `INSERT INTO users (id, name, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, avatar_url, password_hash, created_at`,
      [id, name, email, passwordHash],
    );
    return { ok: true, user: mapUser(rows[0]) };
  } catch (error) {
    if (error.code === "23505") {
      return { ok: false, reason: "duplicate_email" };
    }
    throw error;
  }
}

/** Memperbarui nama dan/atau foto profil user di PostgreSQL secara dinamis. */
export async function updateUserProfile(id, { name, avatarUrl }) {
  const setClauses = [];
  const values = [];

  if (name !== undefined) {
    values.push(name);
    setClauses.push(`name = $${values.length}`);
  }
  if (avatarUrl !== undefined) {
    values.push(avatarUrl);
    setClauses.push(`avatar_url = $${values.length}`);
  }

  if (setClauses.length === 0) return findUserById(id);

  values.push(id);
  const { rows } = await query(
    `UPDATE users
     SET ${setClauses.join(", ")}
     WHERE id = $${values.length}
     RETURNING id, name, email, avatar_url, password_hash, created_at`,
    values,
  );
  return mapUser(rows[0]);
}

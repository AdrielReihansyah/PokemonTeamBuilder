import crypto from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "ptb_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

// Kunci penandatangan token sesi; di produksi wajib diset lewat environment variable AUTH_SECRET.
const SECRET =
  process.env.AUTH_SECRET ||
  (globalThis.__ptbAuthSecret ??= crypto.createHash("sha256").update(process.cwd()).digest("hex"));

/** Meng-hash password menggunakan scrypt + salt acak 16-byte agar tidak tersimpan sebagai plaintext. */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

/** Memverifikasi password input terhadap hash tersimpan memakai timingSafeEqual (anti timing-attack). */
export function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash).split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

/** Membuat tanda tangan HMAC-SHA256 untuk payload token sesi. */
function signPayload(encodedPayload) {
  return crypto.createHmac("sha256", SECRET).update(encodedPayload).digest("base64url");
}

/** Membuat token sesi bertanda tangan yang berlaku selama 7 hari. */
export function createSessionToken(user) {
  const payload = {
    id: user.id,
    name: user.name,
    email: user.email,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${encoded}.${signPayload(encoded)}`;
}

/** Memvalidasi tanda tangan dan masa berlaku token sesi; mengembalikan null jika tidak valid/kedaluwarsa. */
export function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const expected = signPayload(encoded);
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!payload?.id || payload.exp < Date.now()) return null;
    return { id: payload.id, name: payload.name, email: payload.email };
  } catch {
    return null;
  }
}

/** Membaca cookie HttpOnly dari request dan mengembalikan data user yang sedang login (atau null). */
export async function getSessionUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/** Konfigurasi cookie sesi aman: HttpOnly (tidak bisa diakses JS), SameSite=Lax, dan Secure di produksi. */
export function sessionCookieOptions(maxAge = SESSION_MAX_AGE_SECONDS) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

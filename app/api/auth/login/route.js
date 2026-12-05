import { NextResponse } from "next/server";
import { jsonError, readJsonBody } from "@/lib/apiResponse";
import { createSessionToken, sessionCookieOptions, verifyPassword } from "@/lib/auth";
import { findUserByEmail, toPublicUser } from "@/lib/userStore";

export async function POST(request) {
  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const { email, password } = body.value ?? {};
  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
    return jsonError("Email dan password wajib diisi", 400);
  }

  try {
    const user = await findUserByEmail(email.trim().toLowerCase());
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return jsonError("Email atau password salah", 401);
    }

    const response = NextResponse.json({
      user: toPublicUser(user),
    });
    response.cookies.set({
      ...sessionCookieOptions(),
      value: createSessionToken(user),
    });
    return response;
  } catch (error) {
    console.error("[auth/login]", error);
    return jsonError("Gagal terhubung ke database. Pastikan PostgreSQL aktif dan .env.local sudah sesuai.", 500);
  }
}

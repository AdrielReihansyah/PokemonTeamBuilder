import { NextResponse } from "next/server";
import { jsonError, readJsonBody } from "@/lib/apiResponse";
import { createSessionToken, hashPassword, sessionCookieOptions } from "@/lib/auth";
import { createUser, toPublicUser } from "@/lib/userStore";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const { name, email, password } = body.value ?? {};
  if (typeof name !== "string" || name.trim().length < 2) {
    return jsonError("Nama trainer minimal 2 karakter", 400);
  }
  if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim().toLowerCase())) {
    return jsonError("Format email tidak valid", 400);
  }
  if (typeof password !== "string" || password.length < 6) {
    return jsonError("Password minimal 6 karakter", 400);
  }

  try {
    const created = await createUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: hashPassword(password),
    });

    if (!created.ok) {
      return jsonError("Email sudah terdaftar, silakan masuk", 409);
    }

    const { user } = created;
    const response = NextResponse.json(
      { user: toPublicUser(user) },
      { status: 201 },
    );
    response.cookies.set({
      ...sessionCookieOptions(),
      value: createSessionToken(user),
    });
    return response;
  } catch (error) {
    console.error("[auth/register]", error);
    return jsonError("Gagal terhubung ke database. Pastikan PostgreSQL aktif dan .env.local sudah sesuai.", 500);
  }
}

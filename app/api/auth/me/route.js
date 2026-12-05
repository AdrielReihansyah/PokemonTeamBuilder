import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { findUserById, toPublicUser } from "@/lib/userStore";

/** GET /api/auth/me — Mengembalikan profil user yang sedang login (atau null jika belum login). */
export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ user: null });

  const user = await findUserById(session.id);
  return NextResponse.json({ user: toPublicUser(user) });
}

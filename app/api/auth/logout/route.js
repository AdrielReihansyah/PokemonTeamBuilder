import { NextResponse } from "next/server";
import { sessionCookieOptions } from "@/lib/auth";

/** POST /api/auth/logout — Menghapus cookie sesi dengan mengatur maxAge = 0. */
export function POST() {
  const response = NextResponse.json({ message: "Berhasil keluar" });
  response.cookies.set({
    ...sessionCookieOptions(0),
    value: "",
  });
  return response;
}

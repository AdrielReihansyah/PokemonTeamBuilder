import { NextResponse } from "next/server";

/** Membuat respons JSON error standar dengan format { error: "pesan" } dan status HTTP tertentu. */
export function jsonError(message, status) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Membaca dan mem-parsing body JSON dari Request secara aman.
 * Jika body kosong atau bukan JSON valid, mengembalikan respons 400 alih-alih crash 500.
 */
export async function readJsonBody(request) {
  try {
    return { ok: true, value: await request.json() };
  } catch {
    return { ok: false, response: jsonError("Body harus JSON yang valid", 400) };
  }
}

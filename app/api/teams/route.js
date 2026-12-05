import { NextResponse } from "next/server";
import { jsonError, readJsonBody } from "@/lib/apiResponse";
import { getSessionUser } from "@/lib/auth";
import { createTeam, getTeams } from "@/lib/teamStore";
import { validateNewTeam } from "@/lib/teamValidation";

const UNAUTHORIZED_MSG = "Silakan masuk atau daftar akun terlebih dahulu untuk mengelola tim";

/** GET /api/teams — Mengambil seluruh tim milik user yang sedang login. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return jsonError(UNAUTHORIZED_MSG, 401);

  return NextResponse.json(await getTeams(user.id));
}

/** POST /api/teams — Membuat tim baru milik user yang sedang login. */
export async function POST(request) {
  const user = await getSessionUser();
  if (!user) return jsonError(UNAUTHORIZED_MSG, 401);

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const result = validateNewTeam(body.value);
  if (!result.ok) return jsonError(result.error, 400);

  const created = await createTeam({ userId: user.id, ...result.value });
  return NextResponse.json(created, { status: 201 });
}

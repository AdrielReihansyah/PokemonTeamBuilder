import { NextResponse } from "next/server";
import { jsonError, readJsonBody } from "@/lib/apiResponse";
import { getSessionUser } from "@/lib/auth";
import { addMemberToTeam, MAX_TEAM_SIZE } from "@/lib/teamStore";
import { validateNewMember } from "@/lib/teamValidation";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** POST /api/teams/[teamId]/members — Menambahkan Pokémon ke tim (maksimal 6 slot). */
export async function POST(request, { params }) {
  const user = await getSessionUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu", 401);

  const { teamId } = await params;
  if (!UUID_PATTERN.test(teamId)) {
    return jsonError(`Tim dengan id "${teamId}" tidak ditemukan`, 404);
  }

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const result = validateNewMember(body.value);
  if (!result.ok) return jsonError(result.error, 400);

  const added = await addMemberToTeam(teamId, result.value, user.id);
  if (added.error === "not_found") {
    return jsonError(`Tim dengan id "${teamId}" tidak ditemukan`, 404);
  }
  if (added.error === "team_full") {
    return jsonError(`Tim sudah penuh (maksimal ideal ${MAX_TEAM_SIZE} Pokémon)`, 400);
  }

  return NextResponse.json(added.member, { status: 201 });
}

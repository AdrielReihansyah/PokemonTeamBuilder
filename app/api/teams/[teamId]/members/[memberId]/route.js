import { NextResponse } from "next/server";
import { jsonError, readJsonBody } from "@/lib/apiResponse";
import { getSessionUser } from "@/lib/auth";
import { removeMemberFromTeam, updateMemberInTeam } from "@/lib/teamStore";
import { validateMemberPatch } from "@/lib/teamValidation";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function notFoundResponse(errorCode, teamId, memberId) {
  if (errorCode === "team_not_found") {
    return jsonError(`Tim dengan id "${teamId}" tidak ditemukan`, 404);
  }
  return jsonError(`Anggota tim dengan id "${memberId}" tidak ditemukan`, 404);
}

/** PATCH /api/teams/[teamId]/members/[memberId] — Mengubah peran, nickname, atau catatan anggota tim. */
export async function PATCH(request, { params }) {
  const user = await getSessionUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu", 401);

  const { teamId, memberId } = await params;
  if (!UUID_PATTERN.test(teamId)) return notFoundResponse("team_not_found", teamId, memberId);
  if (!UUID_PATTERN.test(memberId)) return notFoundResponse("member_not_found", teamId, memberId);

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const result = validateMemberPatch(body.value);
  if (!result.ok) return jsonError(result.error, 400);

  const updated = await updateMemberInTeam(teamId, memberId, result.value, user.id);
  if (updated.error) return notFoundResponse(updated.error, teamId, memberId);

  return NextResponse.json(updated.member);
}

/** DELETE /api/teams/[teamId]/members/[memberId] — Menghapus satu Pokémon dari tim. */
export async function DELETE(_request, { params }) {
  const user = await getSessionUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu", 401);

  const { teamId, memberId } = await params;
  if (!UUID_PATTERN.test(teamId)) return notFoundResponse("team_not_found", teamId, memberId);
  if (!UUID_PATTERN.test(memberId)) return notFoundResponse("member_not_found", teamId, memberId);

  const removed = await removeMemberFromTeam(teamId, memberId, user.id);
  if (removed.error) return notFoundResponse(removed.error, teamId, memberId);

  return NextResponse.json({ message: "Anggota tim berhasil dihapus", id: memberId });
}

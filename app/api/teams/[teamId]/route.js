import { NextResponse } from "next/server";
import { jsonError } from "@/lib/apiResponse";
import { getSessionUser } from "@/lib/auth";
import { deleteTeam } from "@/lib/teamStore";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** DELETE /api/teams/[teamId] — Menghapus tim beserta seluruh anggotanya (khusus pemilik tim). */
export async function DELETE(_request, { params }) {
  const user = await getSessionUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu", 401);

  const { teamId } = await params;

  if (!UUID_PATTERN.test(teamId) || !(await deleteTeam(teamId, user.id))) {
    return jsonError(`Tim dengan id "${teamId}" tidak ditemukan`, 404);
  }

  return NextResponse.json({ message: "Tim berhasil dihapus", id: teamId });
}

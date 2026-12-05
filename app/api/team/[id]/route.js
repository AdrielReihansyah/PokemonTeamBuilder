import { NextResponse } from "next/server";
import { jsonError, readJsonBody } from "@/lib/apiResponse";
import { getMember, removeMember, updateMember } from "@/lib/teamStore";
import { validateMemberPatch } from "@/lib/teamValidation";

function memberNotFound(id) {
  return jsonError(`Anggota tim dengan id "${id}" tidak ditemukan`, 404);
}

export async function PATCH(request, { params }) {
  const { id } = await params;

  // 404 before 400: a body cannot be "invalid" for a member that does not exist.
  if (!getMember(id)) return memberNotFound(id);

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const result = validateMemberPatch(body.value);
  if (!result.ok) return jsonError(result.error, 400);

  return NextResponse.json(updateMember(id, result.value));
}

export async function DELETE(_request, { params }) {
  const { id } = await params;

  if (!removeMember(id)) return memberNotFound(id);

  return NextResponse.json({ message: "Anggota tim berhasil dihapus", id });
}

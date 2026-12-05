import { NextResponse } from "next/server";
import { jsonError, readJsonBody } from "@/lib/apiResponse";
import { addMember, getTeam } from "@/lib/teamStore";
import { validateNewMember } from "@/lib/teamValidation";

export function GET() {
  return NextResponse.json(getTeam());
}

export async function POST(request) {
  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const result = validateNewMember(body.value);
  if (!result.ok) return jsonError(result.error, 400);

  return NextResponse.json(addMember(result.value), { status: 201 });
}

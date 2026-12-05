import { NextResponse } from "next/server";
import { jsonError, readJsonBody } from "@/lib/apiResponse";
import { createSessionToken, getSessionUser, sessionCookieOptions } from "@/lib/auth";
import { toPublicUser, updateUserProfile } from "@/lib/userStore";

const MAX_AVATAR_LENGTH = 2_000_000;

function isValidAvatarUrl(value) {
  if (value === "") return true;
  if (typeof value !== "string" || value.length > MAX_AVATAR_LENGTH) return false;
  return value.startsWith("https://") || value.startsWith("data:image/");
}

export async function PATCH(request) {
  const session = await getSessionUser();
  if (!session) return jsonError("Silakan masuk terlebih dahulu", 401);

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const { name, avatarUrl } = body.value ?? {};
  const changes = {};

  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 40) {
      return jsonError("Nama trainer harus 2 sampai 40 karakter", 400);
    }
    changes.name = name.trim();
  }

  if (avatarUrl !== undefined) {
    if (!isValidAvatarUrl(avatarUrl)) {
      return jsonError("Foto profil tidak valid atau ukuran gambar terlalu besar", 400);
    }
    changes.avatarUrl = avatarUrl;
  }

  if (Object.keys(changes).length === 0) {
    return jsonError("Kirim nama atau foto profil untuk diperbarui", 400);
  }

  const updated = await updateUserProfile(session.id, changes);
  if (!updated) return jsonError("Akun tidak ditemukan", 404);

  const publicUser = toPublicUser(updated);
  const response = NextResponse.json({ user: publicUser });
  response.cookies.set({
    ...sessionCookieOptions(),
    value: createSessionToken(publicUser),
  });
  return response;
}

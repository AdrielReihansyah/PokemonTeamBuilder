import { ROLES, isValidRole } from "./roles.js";

const NICKNAME_MAX_LENGTH = 30;
const NOTES_MAX_LENGTH = 280;

const ROLE_ERROR = `role harus salah satu dari: ${ROLES.join(", ")}`;

// Every validator returns { ok: true, value } or { ok: false, error },
// so route handlers never have to guess what went wrong.
function fail(error) {
  return { ok: false, error };
}

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readOptionalText(value, field, maxLength) {
  if (value === undefined) return { ok: true, value: undefined };
  if (typeof value !== "string") return fail(`${field} harus berupa string`);
  const trimmed = value.trim();
  if (trimmed.length > maxLength) return fail(`${field} maksimal ${maxLength} karakter`);
  return { ok: true, value: trimmed };
}

export function validateNewMember(body) {
  if (!isPlainObject(body)) return fail("Body harus berupa objek JSON");

  const { pokemonId, name, role } = body;

  if (!Number.isInteger(pokemonId) || pokemonId <= 0) {
    return fail("pokemonId wajib diisi dan harus bilangan bulat lebih dari 0");
  }
  if (typeof name !== "string" || name.trim() === "") {
    return fail("name wajib diisi dan tidak boleh kosong");
  }
  if (!isValidRole(role)) return fail(ROLE_ERROR);

  const nickname = readOptionalText(body.nickname, "nickname", NICKNAME_MAX_LENGTH);
  if (!nickname.ok) return nickname;
  const notes = readOptionalText(body.notes, "notes", NOTES_MAX_LENGTH);
  if (!notes.ok) return notes;

  return {
    ok: true,
    value: {
      pokemonId,
      name: name.trim().toLowerCase(),
      role,
      nickname: nickname.value ?? "",
      notes: notes.value ?? "",
    },
  };
}

export function validateMemberPatch(body) {
  if (!isPlainObject(body)) return fail("Body harus berupa objek JSON");

  const changes = {};

  if (body.role !== undefined) {
    if (!isValidRole(body.role)) return fail(ROLE_ERROR);
    changes.role = body.role;
  }

  const nickname = readOptionalText(body.nickname, "nickname", NICKNAME_MAX_LENGTH);
  if (!nickname.ok) return nickname;
  if (nickname.value !== undefined) changes.nickname = nickname.value;

  const notes = readOptionalText(body.notes, "notes", NOTES_MAX_LENGTH);
  if (!notes.ok) return notes;
  if (notes.value !== undefined) changes.notes = notes.value;

  if (Object.keys(changes).length === 0) {
    return fail("Kirim minimal satu field: role, nickname, atau notes");
  }

  return { ok: true, value: changes };
}

const TEAM_NAME_MAX_LENGTH = 40;
const TEAM_DESC_MAX_LENGTH = 160;

export function validateNewTeam(body) {
  if (!isPlainObject(body)) return fail("Body harus berupa objek JSON");
  if (typeof body.name !== "string" || body.name.trim() === "") {
    return fail("Nama tim wajib diisi dan tidak boleh kosong");
  }
  const name = body.name.trim();
  if (name.length > TEAM_NAME_MAX_LENGTH) {
    return fail(`Nama tim maksimal ${TEAM_NAME_MAX_LENGTH} karakter`);
  }

  const description = readOptionalText(body.description, "description", TEAM_DESC_MAX_LENGTH);
  if (!description.ok) return description;

  return {
    ok: true,
    value: {
      name,
      description: description.value ?? "",
    },
  };
}

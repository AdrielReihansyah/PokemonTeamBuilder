import { query, withTransaction } from "./db.js";
import { MAX_TEAM_SIZE } from "./roles.js";

export { MAX_TEAM_SIZE };

// Legacy single-team in-memory array kept for /api/team compatibility.
const team = (globalThis.__pokemonTeam ??= []);

function mapMember(row) {
  return {
    id: row.id,
    pokemonId: row.pokemon_id,
    name: row.name,
    nickname: row.nickname,
    role: row.role,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

/** Mengambil seluruh tim beserta daftar anggotanya milik `userId` dari PostgreSQL. */
export async function getTeams(userId) {
  const { rows: teamRows } = await query(
    `SELECT id, user_id, name, description, created_at
     FROM teams
     WHERE user_id = $1
     ORDER BY created_at ASC`,
    [userId],
  );
  if (teamRows.length === 0) return [];

  const teamIds = teamRows.map((row) => row.id);
  const { rows: memberRows } = await query(
    `SELECT id, team_id, pokemon_id, name, nickname, role, notes, created_at
     FROM team_members
     WHERE team_id = ANY($1::uuid[])
     ORDER BY created_at ASC`,
    [teamIds],
  );

  const membersByTeam = new Map();
  for (const row of memberRows) {
    const list = membersByTeam.get(row.team_id) ?? [];
    list.push(mapMember(row));
    membersByTeam.set(row.team_id, list);
  }

  return teamRows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    name: row.name,
    description: row.description,
    members: membersByTeam.get(row.id) ?? [],
    createdAt: row.created_at,
  }));
}

/** Membuat tim baru milik `userId` di tabel `teams`. */
export async function createTeam({ userId, name, description }) {
  const id = crypto.randomUUID();
  const { rows } = await query(
    `INSERT INTO teams (id, user_id, name, description)
     VALUES ($1, $2, $3, $4)
     RETURNING id, user_id, name, description, created_at`,
    [id, userId, name, description],
  );
  const row = rows[0];
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    description: row.description,
    members: [],
    createdAt: row.created_at,
  };
}

/** Menghapus tim berdasarkan ID dan pemilik (`userId`); anggota ikut terhapus via ON DELETE CASCADE. */
export async function deleteTeam(teamId, userId) {
  const { rowCount } = await query(
    "DELETE FROM teams WHERE id = $1 AND user_id = $2",
    [teamId, userId],
  );
  return rowCount > 0;
}

/**
 * Menambahkan Pokémon ke tim dalam transaksi database (`FOR UPDATE`) agar batas 6 anggota tidak terlewati.
 */
export async function addMemberToTeam(teamId, { pokemonId, name, nickname, role, notes }, userId) {
  return withTransaction(async (client) => {
    // Lock the parent team row so concurrent inserts cannot exceed MAX_TEAM_SIZE.
    const { rows: teamRows } = await client.query(
      "SELECT id FROM teams WHERE id = $1 AND user_id = $2 FOR UPDATE",
      [teamId, userId],
    );
    if (teamRows.length === 0) return { error: "not_found" };

    const { rows: countRows } = await client.query(
      "SELECT COUNT(*)::int AS total FROM team_members WHERE team_id = $1",
      [teamId],
    );
    if (countRows[0].total >= MAX_TEAM_SIZE) return { error: "team_full" };

    const id = crypto.randomUUID();
    const { rows } = await client.query(
      `INSERT INTO team_members (id, team_id, pokemon_id, name, nickname, role, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, pokemon_id, name, nickname, role, notes, created_at`,
      [id, teamId, pokemonId, name, nickname, role, notes],
    );
    return { member: mapMember(rows[0]) };
  });
}

/** Mengubah peran, nickname, atau catatan satu anggota tim milik `userId`. */
export async function updateMemberInTeam(teamId, memberId, changes, userId) {
  const { rows: teamRows } = await query(
    "SELECT id FROM teams WHERE id = $1 AND user_id = $2",
    [teamId, userId],
  );
  if (teamRows.length === 0) return { error: "team_not_found" };

  const setClauses = [];
  const values = [];
  for (const field of ["role", "nickname", "notes"]) {
    if (changes[field] !== undefined) {
      values.push(changes[field]);
      setClauses.push(`${field} = $${values.length}`);
    }
  }

  values.push(memberId, teamId);
  const { rows } = await query(
    `UPDATE team_members
     SET ${setClauses.join(", ")}
     WHERE id = $${values.length - 1} AND team_id = $${values.length}
     RETURNING id, pokemon_id, name, nickname, role, notes, created_at`,
    values,
  );
  if (rows.length === 0) return { error: "member_not_found" };
  return { member: mapMember(rows[0]) };
}

/** Menghapus satu anggota Pokémon dari tim milik `userId`. */
export async function removeMemberFromTeam(teamId, memberId, userId) {
  const { rows: teamRows } = await query(
    "SELECT id FROM teams WHERE id = $1 AND user_id = $2",
    [teamId, userId],
  );
  if (teamRows.length === 0) return { error: "team_not_found" };

  const { rowCount } = await query(
    "DELETE FROM team_members WHERE id = $1 AND team_id = $2",
    [memberId, teamId],
  );
  if (rowCount === 0) return { error: "member_not_found" };
  return { ok: true };
}

export function getTeam() {
  return team;
}

export function getMember(id) {
  return team.find((member) => member.id === id);
}

export function addMember({ pokemonId, name, nickname, role, notes }) {
  const member = {
    id: crypto.randomUUID(),
    pokemonId,
    name,
    nickname,
    role,
    notes,
    createdAt: new Date().toISOString(),
  };
  team.push(member);
  return member;
}

export function updateMember(id, changes) {
  const member = getMember(id);
  if (!member) return undefined;
  Object.assign(member, changes);
  return member;
}

export function removeMember(id) {
  const index = team.findIndex((member) => member.id === id);
  if (index === -1) return false;
  team.splice(index, 1);
  return true;
}

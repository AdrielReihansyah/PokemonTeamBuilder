// Browser-side client for /api/team and /api/teams routes.
// Every call resolves with parsed JSON or throws an Error carrying the API's `error` message.
async function requestJson(url, options = {}) {
  const headers = options.body ? { "Content-Type": "application/json", ...options.headers } : options.headers;
  const response = await fetch(url, {
    ...options,
    headers,
    signal: options.signal ?? AbortSignal.timeout(10000),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error ?? `Request gagal (${response.status})`);
  return payload;
}

export function fetchTeams(options = {}) {
  return requestJson("/api/teams", { cache: "no-store", ...options });
}

export function createTeamApi(team) {
  return requestJson("/api/teams", { method: "POST", body: JSON.stringify(team) });
}

export function deleteTeamApi(teamId) {
  return requestJson(`/api/teams/${teamId}`, { method: "DELETE" });
}

export function addMemberToTeamApi(teamId, member) {
  return requestJson(`/api/teams/${teamId}/members`, { method: "POST", body: JSON.stringify(member) });
}

export function patchTeamMemberApi(teamId, memberId, changes) {
  return requestJson(`/api/teams/${teamId}/members/${memberId}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deleteTeamMemberApi(teamId, memberId) {
  return requestJson(`/api/teams/${teamId}/members/${memberId}`, { method: "DELETE" });
}

// Legacy single-team helpers kept for compatibility.
export function fetchTeam(options = {}) {
  return requestJson("/api/team", { cache: "no-store", ...options });
}

export function createMember(member) {
  return requestJson("/api/team", { method: "POST", body: JSON.stringify(member) });
}

export function patchMember(id, changes) {
  return requestJson(`/api/team/${id}`, { method: "PATCH", body: JSON.stringify(changes) });
}

export function deleteMember(id) {
  return requestJson(`/api/team/${id}`, { method: "DELETE" });
}

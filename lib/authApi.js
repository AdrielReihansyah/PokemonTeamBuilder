async function authRequest(url, options = {}) {
  const headers = options.body ? { "Content-Type": "application/json", ...options.headers } : options.headers;
  const response = await fetch(url, {
    ...options,
    headers,
    signal: options.signal ?? AbortSignal.timeout(10000),
  });
  const text = await response.text();
  let payload = {};
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = {};
    }
  }
  if (!response.ok) throw new Error(payload.error ?? `Request gagal (${response.status})`);
  return payload;
}

export function fetchCurrentUser(options = {}) {
  return authRequest("/api/auth/me", { cache: "no-store", ...options });
}

export function registerApi(data) {
  return authRequest("/api/auth/register", { method: "POST", body: JSON.stringify(data) });
}

export function loginApi(data) {
  return authRequest("/api/auth/login", { method: "POST", body: JSON.stringify(data) });
}

export function logoutApi() {
  return authRequest("/api/auth/logout", { method: "POST" });
}

export function updateProfileApi(data) {
  return authRequest("/api/auth/profile", { method: "PATCH", body: JSON.stringify(data) });
}

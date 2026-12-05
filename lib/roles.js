// Shared by the route handlers (validation) and the client UI (labels + colors),
// so it must stay free of server-only code.
export const MAX_TEAM_SIZE = 6;

export const ROLES = ["attacker", "defender", "speedster", "support", "tank"];

export const ROLE_STYLES = {
  attacker: { label: "Attacker", className: "bg-red-100 text-red-800 ring-red-200" },
  defender: { label: "Defender", className: "bg-sky-100 text-sky-800 ring-sky-200" },
  speedster: { label: "Speedster", className: "bg-amber-100 text-amber-800 ring-amber-200" },
  support: { label: "Support", className: "bg-emerald-100 text-emerald-800 ring-emerald-200" },
  tank: { label: "Tank", className: "bg-stone-200 text-stone-800 ring-stone-300" },
};

export function isValidRole(value) {
  return ROLES.includes(value);
}

import { ROLE_STYLES } from "@/lib/roles";

export default function RoleBadge({ role }) {
  const { label, className } = ROLE_STYLES[role];
  return <span className={`rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${className}`}>{label}</span>;
}

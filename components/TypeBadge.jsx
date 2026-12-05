import { getTypeColor } from "@/lib/typeColors";

export default function TypeBadge({ type }) {
  return (
    <span className={`rounded-md px-2 py-0.5 text-xs font-medium capitalize ${getTypeColor(type)}`}>{type}</span>
  );
}

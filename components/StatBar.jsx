import { MAX_BASE_STAT, STAT_DISPLAY } from "@/lib/pokeapi";

export default function StatBar({ statName, value }) {
  const { label, barClassName } = STAT_DISPLAY[statName];
  const widthPercent = Math.min(100, Math.round((value / MAX_BASE_STAT) * 100));

  return (
    <div className="grid grid-cols-[4.5rem_2.5rem_1fr] items-center gap-3 text-sm">
      <dt className="text-stone-500">{label}</dt>
      <dd className="text-right font-mono text-stone-900 tabular-nums">{value}</dd>
      <dd
        className="h-2 overflow-hidden rounded-full bg-stone-200"
        role="meter"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={MAX_BASE_STAT}
      >
        <div className={`h-full rounded-full ${barClassName}`} style={{ width: `${widthPercent}%` }} />
      </dd>
    </div>
  );
}

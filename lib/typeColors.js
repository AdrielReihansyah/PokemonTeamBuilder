// Full class strings (never built dynamically) so Tailwind can find them at build time.
export const TYPE_COLORS = {
  normal: "bg-stone-200 text-stone-800",
  fire: "bg-orange-500 text-white",
  water: "bg-blue-500 text-white",
  grass: "bg-green-600 text-white",
  electric: "bg-yellow-300 text-yellow-950",
  ice: "bg-cyan-200 text-cyan-950",
  fighting: "bg-red-700 text-white",
  poison: "bg-fuchsia-700 text-white",
  ground: "bg-amber-600 text-white",
  flying: "bg-indigo-300 text-indigo-950",
  psychic: "bg-purple-600 text-white",
  bug: "bg-lime-600 text-white",
  rock: "bg-yellow-800 text-white",
  ghost: "bg-violet-800 text-white",
  dragon: "bg-indigo-700 text-white",
  dark: "bg-neutral-800 text-white",
  steel: "bg-slate-400 text-slate-950",
  fairy: "bg-pink-300 text-pink-950",
};

const UNKNOWN_TYPE_COLOR = "bg-stone-300 text-stone-900";

export function getTypeColor(typeName) {
  return TYPE_COLORS[typeName] ?? UNKNOWN_TYPE_COLOR;
}

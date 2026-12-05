import PokeBallMark from "@/components/PokeBallMark";

export default function EmptyTeam() {
  return (
    <div className="glass-panel flex flex-col items-center border-dashed px-6 py-16 text-center">
      <div className="flex gap-3" aria-hidden="true">
        <PokeBallMark className="size-10 -rotate-12 text-stone-900" />
        <PokeBallMark className="size-10 translate-y-2 text-stone-300 opacity-60" />
        <PokeBallMark className="size-10 rotate-12 text-stone-300 opacity-60" />
      </div>
      <h2 className="mt-6 font-medium text-stone-900">Belum ada tim</h2>
      <p className="mt-1 max-w-xs text-sm text-stone-600">
        Buat tim pertamamu di formulir sebelah kiri (misalnya Tim 1), lalu klik timnya untuk mulai menyusun 6 Pokémon.
      </p>
    </div>
  );
}

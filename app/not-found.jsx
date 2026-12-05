import Link from "next/link";
import PokeBallMark from "@/components/PokeBallMark";
import { PRIMARY_BUTTON } from "@/lib/buttonStyles";

export default function NotFound() {
  return (
    <section className="mx-auto mt-12 max-w-md text-center">
      <div className="relative mx-auto w-fit">
        <PokeBallMark className="size-24 rotate-12 text-stone-900" />
        <span className="absolute -right-6 -bottom-2 rounded-md bg-stone-900 px-2 py-0.5 font-mono text-xs text-white">
          #???
        </span>
      </div>
      <h1 className="mt-8 text-2xl font-semibold tracking-tight text-stone-900">Pokémon tidak ditemukan</h1>
      <p className="mt-2 text-stone-600">
        Bola ini kosong. Nomor Pokédex atau halaman yang kamu cari tidak ada.
      </p>
      <Link href="/pokedex" className={`mt-6 ${PRIMARY_BUTTON}`}>
        Kembali ke Pokédex
      </Link>
    </section>
  );
}

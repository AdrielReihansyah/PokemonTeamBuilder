import Link from "next/link";
import PokeBallMark from "@/components/PokeBallMark";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/pokedex", label: "Pokédex" },
  { href: "/team", label: "Tim Saya" },
  { href: "/auth", label: "Akun Trainer" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-stone-900/8 bg-white/75 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="flex flex-col gap-3">
            <Link href="/" className="flex w-fit items-center gap-2.5 font-medium text-stone-900">
              <span className="flex size-8 items-center justify-center rounded-xl border border-stone-900/10 bg-white shadow-[0_2px_0_rgb(28_25_23/0.06)]">
                <PokeBallMark className="size-5 text-stone-900" />
              </span>
              <span className="tracking-tight">
                Pokémon <span className="text-stone-500">Team Builder</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-stone-600">
              Perencana tim 6 Pokémon dengan klasifikasi 5 peran otomatis, rekomendasi komposisi, dan penyimpanan
              berbasis akun.
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-stone-900">Navigasi</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-stone-600">
              {NAV_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="transition-colors hover:text-stone-900">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium text-stone-900">Informasi proyek</p>
            <dl className="mt-3 flex flex-col gap-2 text-sm text-stone-600">
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-stone-500">Pembuat</dt>
                <dd className="font-medium text-stone-900">Adriel Reihansyah Setiawan</dd>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-stone-500">NPM</dt>
                <dd className="font-mono text-stone-900 tabular-nums">243040091</dd>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-stone-500">Katalog</dt>
                <dd className="font-mono text-stone-700 tabular-nums">75 Pokémon · 15/peran</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-stone-900/8 pt-6 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Pokémon Team Builder · Adriel Reihansyah Setiawan (243040091)</p>
          <p>Data Pokémon dari PokeAPI v2</p>
        </div>
      </div>
    </footer>
  );
}

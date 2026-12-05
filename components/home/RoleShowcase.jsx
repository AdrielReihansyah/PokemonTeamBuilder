"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import RoleBadge from "@/components/RoleBadge";
import { formatDexNumber, getArtworkUrl } from "@/lib/pokeapi";
import { ROLE_STYLES } from "@/lib/roles";

const ROLE_SHOWCASE = [
  {
    role: "attacker",
    pokemonId: 6,
    name: "Charizard",
    statLabel: "Sp. Atk",
    statValue: 109,
    summary: "Pemberi damage utama untuk menembus pertahanan lawan dan menyelesaikan pertarungan.",
  },
  {
    role: "defender",
    pokemonId: 9,
    name: "Blastoise",
    statLabel: "Sp. Def",
    statValue: 105,
    summary: "Penahan serangan fisik maupun spesial agar lini belakang tim tetap aman.",
  },
  {
    role: "speedster",
    pokemonId: 25,
    name: "Pikachu",
    statLabel: "Speed",
    statValue: 90,
    summary: "Bergerak paling awal untuk membuka tempo atau menghabisi lawan yang tersisa sedikit HP.",
  },
  {
    role: "tank",
    pokemonId: 39,
    name: "Jigglypuff",
    statLabel: "HP",
    statValue: 115,
    summary: "Memiliki cadangan HP paling tebal untuk menyerap serangan beruntun.",
  },
  {
    role: "support",
    pokemonId: 12,
    name: "Butterfree",
    statLabel: "Utilitas",
    statValue: 90,
    summary: "Menjaga fleksibilitas tim lewat efek status dan dukungan peran pelengkap.",
  },
];

export default function RoleShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = ROLE_SHOWCASE[activeIndex];
  const statPercent = Math.min(100, Math.round((current.statValue / 150) * 100));

  return (
    <section aria-labelledby="roles-heading" className="glass-panel p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-stone-500">KLASIFIKASI OTOMATIS · 15 PER PERAN</p>
          <h2 id="roles-heading" className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">
            Kenali 5 peran sebelum menyusun tim
          </h2>
        </div>
        <Link
          href="/pokedex"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-dex-600 transition-colors hover:text-dex-700"
        >
          Lihat semua 75 Pokémon
          <ArrowRight className="size-4" strokeWidth={1.75} />
        </Link>
      </div>

      <div className="mt-6 grid items-center gap-6 lg:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col gap-2">
          {ROLE_SHOWCASE.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-[background-color,border-color,transform] duration-150 ${
                  active
                    ? "border-stone-900/15 bg-white shadow-[0_2px_0_rgb(28_25_23/0.06)]"
                    : "border-transparent bg-stone-100/60 hover:bg-white/70"
                }`}
              >
                <div className="flex items-center gap-3">
                  <RoleBadge role={item.role} />
                  <span className="text-sm font-medium text-stone-800">{item.name}</span>
                </div>
                <span className="font-mono text-xs text-stone-500 tabular-nums">15 Pokémon</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col items-center gap-6 rounded-2xl border border-stone-900/8 bg-white p-6 shadow-[inset_0_1px_0_rgb(255_255_255/0.8)] sm:flex-row">
          <div className="relative size-36 shrink-0 rounded-2xl bg-stone-50 p-3">
            <Image
              src={getArtworkUrl(current.pokemonId)}
              alt={current.name}
              fill
              sizes="144px"
              className="object-contain p-2 drop-shadow-[0_14px_16px_rgb(28_25_23/0.16)]"
            />
          </div>

          <div className="w-full flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-xl font-semibold text-stone-900">{current.name}</h3>
              <span className="font-mono text-xs text-stone-500 tabular-nums">
                {formatDexNumber(current.pokemonId)}
              </span>
            </div>
            <div className="mt-1.5">
              <RoleBadge role={current.role} />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">{current.summary}</p>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Stat unggulan ({current.statLabel})</span>
                <span className="font-mono font-medium text-stone-900 tabular-nums">{current.statValue}</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-dex-500 transition-[width] duration-300"
                  style={{ width: `${statPercent}%` }}
                />
              </div>
            </div>

            <Link
              href={`/pokedex/${current.pokemonId}`}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-stone-700 hover:text-dex-600"
            >
              Lihat detail {ROLE_STYLES[current.role].label} ini →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

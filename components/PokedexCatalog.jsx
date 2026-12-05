"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import PokemonCard from "@/components/PokemonCard";
import { ROLES, ROLE_STYLES } from "@/lib/roles";

const ROLE_HINTS = {
  all: "Semua peran ditampilkan. Klik kategori untuk melihat rekomendasi peran tiap Pokémon.",
  attacker: "Attacker: pemberi damage utama (Attack / Sp. Atk tinggi).",
  defender: "Defender: penahan serangan fisik/spesial (Defense / Sp. Def tinggi).",
  speedster: "Speedster: bergerak duluan untuk menyerang atau membuka tempo (Speed tinggi).",
  support: "Support: membantu keseimbangan tim, status, dan fleksibilitas.",
  tank: "Tank: daya tahan paling tebal untuk menyerap banyak damage (HP tinggi).",
};

export default function PokedexCatalog({ entries }) {
  const [selectedRole, setSelectedRole] = useState("all");
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = entries.filter((entry) => {
    const matchesRole = selectedRole === "all" || entry.recommendedRole === selectedRole;
    const matchesQuery =
      !normalizedQuery || entry.name.includes(normalizedQuery) || String(entry.id) === normalizedQuery;
    return matchesRole && matchesQuery;
  });

  return (
    <div className="mt-6">
      <div className="glass-panel flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedRole("all")}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-[background-color,box-shadow,transform] active:translate-y-[1px] ${
              selectedRole === "all"
                ? "bg-stone-900 text-white shadow-[0_2px_0_#000]"
                : "border border-stone-900/10 bg-white text-stone-700 shadow-[0_1px_0_rgb(28_25_23/0.05)] hover:bg-stone-50"
            }`}
          >
            Semua ({entries.length})
          </button>
          {ROLES.map((role) => {
            const count = entries.filter((entry) => entry.recommendedRole === role).length;
            const active = selectedRole === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => setSelectedRole(role)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-[background-color,box-shadow,transform] active:translate-y-[1px] ${
                  active
                    ? "bg-dex-500 text-white shadow-[0_2px_0_#a52208]"
                    : "border border-stone-900/10 bg-white text-stone-700 shadow-[0_1px_0_rgb(28_25_23/0.05)] hover:bg-stone-50"
                }`}
              >
                {ROLE_STYLES[role].label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400"
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama atau ID..."
            aria-label="Cari Pokémon"
            className="w-full rounded-xl border border-stone-900/10 bg-white py-2 pr-3.5 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-dex-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
        <p>{ROLE_HINTS[selectedRole]}</p>
        <span className="font-mono text-stone-500 tabular-nums">
          Menampilkan {filtered.length} dari {entries.length}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel mt-6 p-10 text-center text-sm text-stone-600">
          Tidak ada Pokémon yang cocok dengan pencarian &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <ul className="mt-6 grid animate-rise-in grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((entry, index) => (
            <li key={entry.id}>
              <PokemonCard {...entry} priority={index < 4} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

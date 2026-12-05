"use client";

import { useState } from "react";
import Image from "next/image";
import { CheckCircle2, Lightbulb } from "lucide-react";
import RoleBadge from "@/components/RoleBadge";
import { formatDexNumber, getArtworkUrl } from "@/lib/pokeapi";

const PRESET_TEAMS = [
  {
    id: "balanced",
    label: "Tim 1 · Seimbang",
    capacity: "6/6 Lengkap",
    isFull: true,
    note: "Komposisi 6 Pokémon ideal terpenuhi: serangan, pertahanan, dan support merata.",
    members: [
      { pokemonId: 6, name: "Charizard", role: "attacker" },
      { pokemonId: 9, name: "Blastoise", role: "defender" },
      { pokemonId: 25, name: "Pikachu", role: "speedster" },
      { pokemonId: 39, name: "Jigglypuff", role: "tank" },
      { pokemonId: 12, name: "Butterfree", role: "support" },
      { pokemonId: 3, name: "Venusaur", role: "attacker" },
    ],
  },
  {
    id: "tempo",
    label: "Tim 2 · Tempo Cepat",
    capacity: "4/6 Aktif",
    isFull: false,
    note: "Rekomendasi build: tambahkan 1 Tank dan 1 Support di 2 slot tersisa.",
    members: [
      { pokemonId: 18, name: "Pidgeot", role: "speedster" },
      { pokemonId: 34, name: "Nidoking", role: "attacker" },
      { pokemonId: 26, name: "Raichu", role: "speedster" },
      { pokemonId: 31, name: "Nidoqueen", role: "tank" },
    ],
  },
];

export default function InteractiveDeckPreview() {
  const [presetIndex, setPresetIndex] = useState(0);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const preset = PRESET_TEAMS[presetIndex];

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-py * 7).toFixed(2)),
      rotateY: Number((px * 8).toFixed(2)),
    });
  }

  function resetTilt() {
    setTilt({ rotateX: 0, rotateY: 0 });
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className="[perspective:1200px]"
    >
      <div
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        }}
        className="glass-panel relative overflow-hidden border-stone-900/10 bg-white/85 p-5 shadow-[0_24px_56px_-24px_rgb(28_25_23/0.24),inset_0_1px_0_rgb(255_255_255/0.9)] transition-transform duration-200 ease-out sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-900/8 pb-4">
          <div className="flex gap-1 rounded-xl bg-stone-100 p-1">
            {PRESET_TEAMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPresetIndex(idx)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  idx === presetIndex
                    ? "bg-white text-stone-900 shadow-xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-medium tabular-nums ${
              preset.isFull ? "bg-emerald-100 text-emerald-800" : "bg-stone-900/6 text-stone-700"
            }`}
          >
            {preset.isFull && <CheckCircle2 className="size-3" strokeWidth={2} />}
            {preset.capacity}
          </span>
        </div>

        <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {preset.members.map((member) => (
            <li
              key={member.pokemonId}
              className="group flex flex-col items-center rounded-xl border border-stone-900/8 bg-white p-3 text-center shadow-[0_2px_0_rgb(28_25_23/0.04)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_20px_-12px_rgb(28_25_23/0.2)]"
            >
              <div className="relative size-14 rounded-lg bg-stone-50">
                <Image
                  src={getArtworkUrl(member.pokemonId)}
                  alt={member.name}
                  fill
                  priority
                  sizes="56px"
                  className="object-contain p-1 transition-transform duration-200 group-hover:scale-105"
                />
              </div>
              <span className="mt-2 font-mono text-[11px] text-stone-400 tabular-nums">
                {formatDexNumber(member.pokemonId)}
              </span>
              <span className="truncate text-xs font-medium text-stone-900">{member.name}</span>
              <div className="mt-1.5">
                <RoleBadge role={member.role} />
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-stone-900/8 bg-stone-50/90 p-3">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-600" strokeWidth={1.75} />
          <p className="text-xs leading-relaxed text-stone-600">{preset.note}</p>
        </div>
      </div>
    </div>
  );
}

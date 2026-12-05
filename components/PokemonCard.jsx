"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import AddToTeamButton from "@/components/AddToTeamButton";
import RoleBadge from "@/components/RoleBadge";
import TypeBadge from "@/components/TypeBadge";
import { formatDexNumber, formatName, getArtworkUrl } from "@/lib/pokeapi";

export default function PokemonCard({ id, name, types, recommendedRole = "support", priority = false }) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-py * 8).toFixed(2)),
      rotateY: Number((px * 10).toFixed(2)),
    });
  }

  function resetTilt() {
    setTilt({ rotateX: 0, rotateY: 0 });
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className="[perspective:900px]"
    >
      <div
        style={{ transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)` }}
        className="glass-panel group flex flex-col border-stone-900/10 bg-white/85 p-4 shadow-[0_2px_0_rgb(28_25_23/0.05),0_12px_28px_-16px_rgb(28_25_23/0.16),inset_0_1px_0_rgb(255_255_255/0.9)] transition-[transform,box-shadow] duration-200 ease-out hover:shadow-[0_22px_44px_-18px_rgb(28_25_23/0.28)]"
      >
        <Link href={`/pokedex/${id}`} className="block">
          <div className="relative aspect-square overflow-hidden rounded-xl border border-stone-900/6 bg-stone-100/75">
            <span className="absolute top-2.5 right-2.5 z-10 rounded-md bg-white/90 px-2 py-0.5 font-mono text-[11px] font-medium text-stone-600 shadow-xs tabular-nums">
              {formatDexNumber(id)}
            </span>
            <Image
              src={getArtworkUrl(id)}
              alt={formatName(name)}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 240px, (min-width: 640px) 45vw, 90vw"
              className="object-contain p-4 drop-shadow-[0_10px_14px_rgb(28_25_23/0.14)] transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-105 group-hover:drop-shadow-[0_18px_22px_rgb(28_25_23/0.24)]"
            />
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-2">
            <h2 className="truncate text-base font-semibold tracking-tight text-stone-900">{formatName(name)}</h2>
            <RoleBadge role={recommendedRole} />
          </div>
          <div className="mt-2 flex gap-1">
            {types.map((type) => (
              <TypeBadge key={type} type={type} />
            ))}
          </div>
        </Link>
        <AddToTeamButton pokemonId={id} pokemonName={name} defaultRole={recommendedRole} />
      </div>
    </div>
  );
}

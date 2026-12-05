"use client";

import { useState } from "react";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { formatDexNumber, getArtworkUrl } from "@/lib/pokeapi";

export default function Pokemon3DStage({ id, displayName, heightDecimeters, weightHectograms }) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isShiny, setIsShiny] = useState(false);
  const [viewMode, setViewMode] = useState("artwork");

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-py * 10).toFixed(2)),
      rotateY: Number((px * 12).toFixed(2)),
    });
  }

  function resetTilt() {
    setTilt({ rotateX: 0, rotateY: 0 });
  }

  const imageUrl =
    viewMode === "animated"
      ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${isShiny ? "shiny/" : ""}${id}.gif`
      : isShiny
        ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`
        : getArtworkUrl(id);

  const heightMeters = (heightDecimeters / 10).toFixed(1);
  const weightKg = (weightHectograms / 10).toFixed(1);

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className="[perspective:1100px]"
    >
      <div
        style={{ transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)` }}
        className="glass-panel group relative flex aspect-square flex-col justify-between overflow-hidden border-stone-900/10 bg-white/85 p-6 shadow-[0_3px_0_rgb(28_25_23/0.05),0_24px_54px_-24px_rgb(28_25_23/0.24),inset_0_1px_0_rgb(255_255_255/0.95)] transition-transform duration-200 ease-out"
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-lg border border-stone-900/8 bg-stone-50 px-2.5 py-1 font-mono text-xs font-medium text-stone-700 tabular-nums">
            {formatDexNumber(id)}
          </span>

          <div className="flex items-center gap-1.5">
            <div className="flex rounded-xl border border-stone-900/8 bg-stone-100 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("artwork")}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                  viewMode === "artwork" ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                Artwork
              </button>
              <button
                type="button"
                onClick={() => setViewMode("animated")}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                  viewMode === "animated" ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                Animasi 3D
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsShiny((prev) => !prev)}
              aria-pressed={isShiny}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                isShiny
                  ? "border-amber-300 bg-amber-50 text-amber-800 shadow-xs"
                  : "border-stone-900/10 bg-white text-stone-600 hover:text-stone-900"
              }`}
            >
              <Sparkles className="size-3.5" strokeWidth={1.75} />
              Shiny
            </button>
          </div>
        </div>

        <div className="relative my-auto flex flex-1 items-center justify-center [transform-style:preserve-3d]">
          <div
            aria-hidden="true"
            className="absolute bottom-4 h-7 w-44 rounded-full bg-stone-900/12 blur-md transition-transform duration-300 group-hover:scale-110"
          />
          {viewMode === "animated" ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={imageUrl}
              alt={`${displayName} animated`}
              className="relative z-10 h-52 w-52 object-contain drop-shadow-[0_18px_22px_rgb(28_25_23/0.22)] transition-transform duration-300 group-hover:-translate-y-2 group-hover:scale-105 sm:h-64 sm:w-64"
            />
          ) : (
            <div className="relative z-10 size-64 transition-transform duration-300 group-hover:-translate-y-2 group-hover:scale-105 sm:size-80">
              <Image
                src={imageUrl}
                alt={displayName}
                fill
                priority
                sizes="(min-width: 1024px) 420px, 85vw"
                className="object-contain drop-shadow-[0_22px_24px_rgb(28_25_23/0.24)]"
              />
            </div>
          )}
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-2 border-t border-stone-900/8 pt-3 text-xs">
          <div className="rounded-xl bg-stone-50 px-3 py-2">
            <span className="text-stone-500">Tinggi</span>
            <p className="font-mono font-semibold text-stone-900 tabular-nums">{heightMeters} m</p>
          </div>
          <div className="rounded-xl bg-stone-50 px-3 py-2">
            <span className="text-stone-500">Berat</span>
            <p className="font-mono font-semibold text-stone-900 tabular-nums">{weightKg} kg</p>
          </div>
        </div>
      </div>
    </div>
  );
}

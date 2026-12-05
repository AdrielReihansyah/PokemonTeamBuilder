"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import RoleBadge from "@/components/RoleBadge";
import ConfirmModal from "@/components/team/ConfirmModal";
import { formatDexNumber, formatName, getArtworkUrl } from "@/lib/pokeapi";
import { ROLES, ROLE_STYLES } from "@/lib/roles";
import { deleteTeamMemberApi, patchTeamMemberApi } from "@/lib/teamApi";

export default function MemberCard({ teamId, member, onUpdated, onRemoved, onError }) {
  const [isBusy, setIsBusy] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const displayName = formatName(member.name);

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-py * 6).toFixed(2)),
      rotateY: Number((px * 7).toFixed(2)),
    });
  }

  function resetTilt() {
    setTilt({ rotateX: 0, rotateY: 0 });
  }

  async function runMutation(mutation) {
    setIsBusy(true);
    try {
      await mutation();
    } catch (error) {
      onError(error.message);
    } finally {
      setIsBusy(false);
    }
  }

  function handleRoleChange(event) {
    const role = event.target.value;
    runMutation(async () => onUpdated(await patchTeamMemberApi(teamId, member.id, { role })));
  }

  function handleConfirmDelete() {
    runMutation(async () => {
      await deleteTeamMemberApi(teamId, member.id);
      setIsConfirmOpen(false);
      onRemoved(member.id);
    });
  }

  return (
    <li
      aria-busy={isBusy}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className="[perspective:900px]"
    >
      <div
        style={{ transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)` }}
        className={`glass-panel group flex animate-rise-in flex-col border-stone-900/10 bg-white/85 p-4 shadow-[0_2px_0_rgb(28_25_23/0.05),0_12px_28px_-16px_rgb(28_25_23/0.16),inset_0_1px_0_rgb(255_255_255/0.9)] transition-[transform,box-shadow,opacity] duration-200 ease-out hover:shadow-[0_20px_40px_-18px_rgb(28_25_23/0.26)] ${
          isBusy ? "opacity-60" : ""
        }`}
      >
        <div className="flex items-start gap-4">
          <Link
            href={`/pokedex/${member.pokemonId}`}
            className="relative size-20 shrink-0 rounded-xl border border-stone-900/8 bg-stone-100/80 transition-colors hover:bg-stone-200/70"
          >
            <Image
              src={getArtworkUrl(member.pokemonId)}
              alt={displayName}
              fill
              sizes="80px"
              className="object-contain p-1.5 drop-shadow-[0_8px_10px_rgb(28_25_23/0.15)] transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-105"
            />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="truncate font-semibold tracking-tight text-stone-900">{member.nickname || displayName}</h3>
              <span className="font-mono text-xs text-stone-500 tabular-nums">{formatDexNumber(member.pokemonId)}</span>
            </div>
            {member.nickname && <p className="truncate text-xs text-stone-500">{displayName}</p>}
            <div className="mt-2">
              <RoleBadge role={member.role} />
            </div>
          </div>
        </div>

        <p className="mt-4 min-h-10 text-sm text-pretty text-stone-600">
          {member.notes || <span className="text-stone-400">Belum ada catatan</span>}
        </p>

        <div className="mt-4 flex items-center gap-2 border-t border-stone-900/6 pt-4">
          <label className="sr-only" htmlFor={`role-${member.id}`}>
            Ubah peran {displayName}
          </label>
          <select
            id={`role-${member.id}`}
            value={member.role}
            onChange={handleRoleChange}
            disabled={isBusy}
            className="h-9 flex-1 rounded-xl border border-stone-900/10 bg-stone-50/80 px-2.5 text-sm text-stone-800 transition-colors hover:border-stone-900/20"
          >
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {ROLE_STYLES[role].label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setIsConfirmOpen(true)}
            disabled={isBusy}
            aria-label={`Hapus ${displayName} dari tim`}
            className="flex size-9 items-center justify-center rounded-xl text-stone-500 transition-colors hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="size-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={isConfirmOpen}
        title={`Hapus "${member.nickname || displayName}"?`}
        description="Pokémon ini akan dikeluarkan dari susunan tim."
        confirmLabel="Ya, Hapus"
        tone="danger"
        isBusy={isBusy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </li>
  );
}

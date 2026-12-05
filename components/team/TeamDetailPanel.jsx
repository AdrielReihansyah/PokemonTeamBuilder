"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Compass, Lightbulb, Plus, Trash2 } from "lucide-react";
import RoleBadge from "@/components/RoleBadge";
import AddMemberToTeamModal from "@/components/team/AddMemberToTeamModal";
import ConfirmModal from "@/components/team/ConfirmModal";
import MemberCard from "@/components/team/MemberCard";
import { getBuildRecommendations } from "@/lib/buildRecommendations";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/lib/buttonStyles";
import { formatDexNumber, formatName, getArtworkUrl } from "@/lib/pokeapi";
import { ROLES, ROLE_STYLES } from "@/lib/roles";
import { deleteTeamMemberApi, patchTeamMemberApi } from "@/lib/teamApi";

const MAX_TEAM_SIZE = 6;

export default function TeamDetailPanel({
  team,
  onMemberAdded,
  onMemberUpdated,
  onMemberRemoved,
  onDeleteTeam,
  onError,
}) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [busyMemberId, setBusyMemberId] = useState(null);
  const [memberToDelete, setMemberToDelete] = useState(null);
  const count = team.members.length;
  const isFull = count >= MAX_TEAM_SIZE;
  const recommendations = getBuildRecommendations(team.members);
  const progressPercent = Math.min(100, Math.round((count / MAX_TEAM_SIZE) * 100));

  async function handleRoleChange(member, nextRole) {
    setBusyMemberId(member.id);
    try {
      const updated = await patchTeamMemberApi(team.id, member.id, { role: nextRole });
      onMemberUpdated(team.id, updated);
    } catch (error) {
      onError(error.message);
    } finally {
      setBusyMemberId(null);
    }
  }

  async function confirmRemoveMember() {
    if (!memberToDelete) return;
    setBusyMemberId(memberToDelete.id);
    try {
      await deleteTeamMemberApi(team.id, memberToDelete.id);
      const removedId = memberToDelete.id;
      setMemberToDelete(null);
      onMemberRemoved(team.id, removedId);
    } catch (error) {
      onError(error.message);
    } finally {
      setBusyMemberId(null);
    }
  }

  if (isFull) {
    return (
      <div className="glass-panel animate-rise-in overflow-hidden border-emerald-300/80 bg-white/90 p-5 shadow-[0_3px_0_rgb(16_185_129/0.22),0_24px_48px_-20px_rgb(28_25_23/0.2),inset_0_1px_0_rgb(255_255_255/0.95)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-900/8 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-semibold text-stone-900">{team.name}</h2>
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="size-3.5" strokeWidth={2} />
                {count}/{MAX_TEAM_SIZE} Tim Lengkap
              </span>
            </div>
            {team.description && <p className="mt-1.5 text-sm text-stone-600">{team.description}</p>}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {ROLES.filter((r) => (recommendations.countsByRole[r] ?? 0) > 0).map((role) => (
                <span
                  key={role}
                  className="rounded-md border border-stone-900/8 bg-stone-50 px-2 py-0.5 text-xs text-stone-700"
                >
                  {recommendations.countsByRole[role]}× {ROLE_STYLES[role].label}
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onDeleteTeam(team)}
            aria-label={`Hapus ${team.name}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-stone-500 transition-colors hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="size-4" strokeWidth={1.5} />
            Hapus tim
          </button>
        </div>

        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {team.members.map((member) => {
            const displayName = formatName(member.name);
            const isBusy = busyMemberId === member.id;
            return (
              <li
                key={member.id}
                aria-busy={isBusy}
                className={`group flex flex-col gap-3 rounded-xl border border-stone-900/8 bg-white p-3.5 shadow-[0_2px_0_rgb(28_25_23/0.04)] transition-[transform,box-shadow,opacity] duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_26px_-14px_rgb(28_25_23/0.2)] ${
                  isBusy ? "opacity-60" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <Link
                    href={`/pokedex/${member.pokemonId}`}
                    className="relative size-16 shrink-0 rounded-lg border border-stone-900/6 bg-stone-100 transition-colors hover:bg-stone-200/70"
                  >
                    <Image
                      src={getArtworkUrl(member.pokemonId)}
                      alt={displayName}
                      fill
                      sizes="64px"
                      className="object-contain p-1 drop-shadow-[0_6px_8px_rgb(28_25_23/0.14)] transition-transform duration-200 group-hover:scale-105"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="truncate text-sm font-medium text-stone-900">{member.nickname || displayName}</h3>
                      <span className="font-mono text-xs text-stone-500 tabular-nums">
                        {formatDexNumber(member.pokemonId)}
                      </span>
                    </div>
                    {member.nickname && <p className="truncate text-xs text-stone-500">{displayName}</p>}
                    <div className="mt-1.5">
                      <RoleBadge role={member.role} />
                    </div>
                  </div>
                </div>

                {member.notes && <p className="text-xs leading-relaxed text-stone-600">{member.notes}</p>}

                <div className="mt-auto flex items-center gap-2 border-t border-stone-900/6 pt-2.5">
                  <select
                    aria-label={`Ubah peran ${displayName}`}
                    value={member.role}
                    disabled={isBusy}
                    onChange={(event) => handleRoleChange(member, event.target.value)}
                    className="h-8 flex-1 rounded-lg border border-stone-900/10 bg-stone-50/80 px-2 text-xs text-stone-800"
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {ROLE_STYLES[role].label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setMemberToDelete(member)}
                    aria-label={`Hapus ${displayName} dari tim`}
                    className="flex size-8 items-center justify-center rounded-lg text-stone-500 transition-colors hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="size-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-stone-900/8 bg-stone-50/90 p-3.5">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-600" strokeWidth={1.75} />
          <div className="text-xs text-stone-600">
            <span className="font-medium text-stone-900">Evaluasi build ({recommendations.status}):</span>{" "}
            {recommendations.tips.map((t) => t.detail).join(" ")}
          </div>
        </div>

        <ConfirmModal
          isOpen={Boolean(memberToDelete)}
          title={`Hapus "${memberToDelete ? memberToDelete.nickname || formatName(memberToDelete.name) : ""}"?`}
          description={`Pokémon ini akan dikeluarkan dari ${team.name}.`}
          confirmLabel="Ya, Hapus"
          tone="danger"
          isBusy={Boolean(memberToDelete && busyMemberId === memberToDelete.id)}
          onConfirm={confirmRemoveMember}
          onCancel={() => setMemberToDelete(null)}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 animate-rise-in">
      <div className="glass-panel border-stone-900/10 bg-white/85 p-5 shadow-[0_2px_0_rgb(28_25_23/0.05),0_18px_36px_-20px_rgb(28_25_23/0.18),inset_0_1px_0_rgb(255_255_255/0.9)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-semibold text-stone-900">{team.name}</h2>
              <span className="rounded-md bg-stone-900/6 px-2 py-0.5 font-mono text-xs text-stone-700 tabular-nums">
                {count}/{MAX_TEAM_SIZE} Pokémon
              </span>
            </div>
            {team.description && <p className="mt-1 text-sm text-stone-600">{team.description}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setIsPickerOpen(true)} className={PRIMARY_BUTTON}>
              <Plus className="size-4" strokeWidth={2} />
              Tambah Anggota
            </button>
            <button
              type="button"
              onClick={() => onDeleteTeam(team)}
              aria-label={`Hapus ${team.name}`}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-stone-500 transition-colors hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="size-4" strokeWidth={1.5} />
              Hapus tim
            </button>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Kapasitas ideal tim</span>
            <span className="font-mono tabular-nums">Maksimal {MAX_TEAM_SIZE} Pokémon</span>
          </div>
          <div className="mt-2 grid grid-cols-6 gap-2">
            {Array.from({ length: MAX_TEAM_SIZE }, (_, idx) => {
              const slotMember = team.members[idx];
              return (
                <div
                  key={idx}
                  className={`flex h-11 items-center justify-center rounded-xl border transition-colors ${
                    slotMember
                      ? "border-stone-900/10 bg-white shadow-[0_2px_0_rgb(28_25_23/0.05)]"
                      : "border-dashed border-stone-900/15 bg-stone-100/60"
                  }`}
                >
                  {slotMember ? (
                    <Image
                      src={getArtworkUrl(slotMember.pokemonId)}
                      alt={slotMember.name}
                      width={32}
                      height={32}
                      className="size-8 object-contain"
                    />
                  ) : (
                    <span className="font-mono text-[11px] text-stone-400">{idx + 1}</span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-stone-200">
            <div
              className="h-full rounded-full bg-dex-500 transition-[width] duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="glass-panel border-stone-900/8 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-dex-50 text-dex-600">
              <Compass className="size-4" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-stone-900">Cara menambahkan Pokémon ke {team.name}</h3>
              <ol className="mt-1.5 list-inside list-decimal space-y-1 text-sm text-stone-600">
                <li>Klik tombol Tambah Anggota / Pilih dari Pop-up untuk memilih rekomendasi atau bebas pilih.</li>
                <li>Atau buka Pokédex lalu klik Tambah ke Tim dan pilih {team.name}.</li>
                <li>Lengkapi hingga {MAX_TEAM_SIZE} Pokémon untuk membuka tampilan kartu tim lengkap.</li>
              </ol>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setIsPickerOpen(true)} className={PRIMARY_BUTTON}>
              <Plus className="size-4" strokeWidth={2} />
              Pilih dari Pop-up
            </button>
            <Link href="/pokedex" className={SECONDARY_BUTTON}>
              Buka Pokédex
            </Link>
          </div>
        </div>
      </div>

      <div className="glass-panel p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="size-4 text-amber-600" strokeWidth={1.75} />
            <h3 className="text-sm font-medium text-stone-900">Rekomendasi build</h3>
          </div>
          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
            {recommendations.status}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-stone-500">{recommendations.summary}</p>
        <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {recommendations.tips.map((tip) => (
            <li key={tip.title} className="rounded-xl border border-stone-900/6 bg-white/80 p-3">
              <p className="text-xs font-medium text-stone-900">{tip.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">{tip.detail}</p>
            </li>
          ))}
        </ul>
      </div>

      {count > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {team.members.map((member) => (
            <MemberCard
              key={member.id}
              teamId={team.id}
              member={member}
              onUpdated={(updated) => onMemberUpdated(team.id, updated)}
              onRemoved={(memberId) => onMemberRemoved(team.id, memberId)}
              onError={onError}
            />
          ))}
        </ul>
      )}

      <AddMemberToTeamModal
        team={team}
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onMemberAdded={onMemberAdded}
      />
    </div>
  );
}

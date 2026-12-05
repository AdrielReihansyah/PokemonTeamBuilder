"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { Check, LoaderCircle, Lock, Plus, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/lib/buttonStyles";
import { formatDexNumber, formatName, getArtworkUrl } from "@/lib/pokeapi";
import { ROLES, ROLE_STYLES } from "@/lib/roles";
import { addMemberToTeamApi, createTeamApi, fetchTeams } from "@/lib/teamApi";

const FIELD_CLASS =
  "mt-1.5 w-full rounded-lg border border-stone-900/10 bg-white px-3 py-2 text-sm text-stone-900 transition-colors placeholder:text-stone-400 hover:border-stone-900/20 focus:border-dex-500 focus:outline-none";

const MAX_TEAM_SIZE = 6;

export default function AddToTeamButton({ pokemonId, pokemonName, defaultRole = "attacker", variant = "compact" }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [teams, setTeams] = useState([]);
  const [isLoadingTeams, setIsLoadingTeams] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [newTeamName, setNewTeamName] = useState("Tim 1");
  const [role, setRole] = useState(defaultRole);
  const [nickname, setNickname] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  const displayName = formatName(pokemonName);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(""), 2000);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  useEffect(() => {
    if (!isOpen || !user) return;
    let cancelled = false;

    async function load() {
      setIsLoadingTeams(true);
      setErrorMsg("");
      try {
        const list = await fetchTeams();
        if (cancelled) return;
        setTeams(list);
        const available = list.find((t) => t.members.length < MAX_TEAM_SIZE);
        setSelectedTeamId(available?.id ?? "__new__");
      } catch (error) {
        if (!cancelled) setErrorMsg(error.message);
      } finally {
        if (!cancelled) setIsLoadingTeams(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [isOpen, user]);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    try {
      let targetTeamId = selectedTeamId;
      let targetTeamName = teams.find((t) => t.id === selectedTeamId)?.name;

      if (selectedTeamId === "__new__" || teams.length === 0) {
        const createdTeam = await createTeamApi({ name: newTeamName, description: "" });
        targetTeamId = createdTeam.id;
        targetTeamName = createdTeam.name;
      }

      await addMemberToTeamApi(targetTeamId, {
        pokemonId,
        name: pokemonName,
        nickname,
        role,
        notes,
      });

      setNickname("");
      setNotes("");
      setIsOpen(false);
      setToastMsg(`${displayName} berhasil ditambahkan ke ${targetTeamName}`);
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {variant === "primary" ? (
        <button type="button" onClick={() => setIsOpen(true)} className={`w-full ${PRIMARY_BUTTON}`}>
          <Plus className="size-4" strokeWidth={2} />
          Tambah ke Tim
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-stone-900/10 bg-white/85 px-3 text-xs font-medium text-stone-800 transition-colors hover:border-dex-500/40 hover:bg-dex-50 hover:text-dex-700"
        >
          <Plus className="size-3.5" strokeWidth={2} />
          Tambah ke Tim
        </button>
      )}

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-add-pokemon"
          >
          <div className="glass-panel w-full max-w-md bg-white/95 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative size-14 shrink-0 rounded-xl bg-stone-100">
                  <Image
                    src={getArtworkUrl(pokemonId)}
                    alt={displayName}
                    fill
                    sizes="56px"
                    className="object-contain p-1"
                  />
                </div>
                <div>
                  <p className="font-mono text-xs text-stone-500 tabular-nums">{formatDexNumber(pokemonId)}</p>
                  <h2 id="modal-add-pokemon" className="text-lg font-semibold text-stone-900">
                    Masukkan {displayName} ke Tim
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup pop-up"
                className="rounded-lg p-1.5 text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900"
              >
                <X className="size-4" strokeWidth={1.5} />
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
              >
                {errorMsg}
              </div>
            )}

            {!user ? (
              <div className="mt-5 rounded-xl border border-stone-900/8 bg-stone-50 p-5 text-center">
                <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-dex-50 text-dex-600">
                  <Lock className="size-4" strokeWidth={1.75} />
                </div>
                <p className="mt-3 text-sm font-medium text-stone-900">Masuk atau daftar akun dulu</p>
                <p className="mt-1 text-xs text-stone-600">
                  Kamu perlu akun Trainer sebelum bisa membuat tim dan menyimpan Pokémon.
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <Link href="/auth?mode=login" className={PRIMARY_BUTTON}>
                    Masuk
                  </Link>
                  <Link href="/auth?mode=register" className={SECONDARY_BUTTON}>
                    Daftar
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
              <label className="text-sm text-stone-700">
                Pilih Tim
                {isLoadingTeams ? (
                  <div className="skeleton mt-1.5 h-9 w-full" />
                ) : (
                  <select
                    value={selectedTeamId}
                    onChange={(event) => setSelectedTeamId(event.target.value)}
                    className={FIELD_CLASS}
                  >
                    {teams.map((team) => {
                      const isFull = team.members.length >= MAX_TEAM_SIZE;
                      return (
                        <option key={team.id} value={team.id} disabled={isFull}>
                          {team.name} ({team.members.length}/{MAX_TEAM_SIZE} Pokémon){isFull ? " — Penuh" : ""}
                        </option>
                      );
                    })}
                    <option value="__new__">+ Buat Tim Baru</option>
                  </select>
                )}
              </label>

              {(selectedTeamId === "__new__" || teams.length === 0) && !isLoadingTeams && (
                <label className="text-sm text-stone-700">
                  Nama Tim Baru
                  <input
                    value={newTeamName}
                    onChange={(event) => setNewTeamName(event.target.value)}
                    placeholder="Tim 1"
                    maxLength={40}
                    className={FIELD_CLASS}
                  />
                </label>
              )}

              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm text-stone-700">
                  Peran
                  <select value={role} onChange={(event) => setRole(event.target.value)} className={FIELD_CLASS}>
                    {ROLES.map((item) => (
                      <option key={item} value={item}>
                        {ROLE_STYLES[item].label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm text-stone-700">
                  Nickname <span className="text-stone-400">(opsional)</span>
                  <input
                    value={nickname}
                    onChange={(event) => setNickname(event.target.value)}
                    placeholder="Volt"
                    maxLength={30}
                    className={FIELD_CLASS}
                  />
                </label>
              </div>

              <label className="text-sm text-stone-700">
                Catatan <span className="text-stone-400">(opsional)</span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Strategi atau moveset utama"
                  maxLength={280}
                  className={`${FIELD_CLASS} resize-none`}
                />
              </label>

              <div className="mt-1 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setIsOpen(false)} className={SECONDARY_BUTTON}>
                  Tutup
                </button>
                <button type="submit" disabled={isSubmitting || isLoadingTeams} className={PRIMARY_BUTTON}>
                  {isSubmitting ? (
                    <LoaderCircle className="size-4 animate-spin" strokeWidth={2} />
                  ) : (
                    <Plus className="size-4" strokeWidth={2} />
                  )}
                  {isSubmitting ? "Menyimpan" : "Simpan ke Tim"}
                </button>
              </div>
            </form>
            )}
          </div>
        </div>,
          document.body,
        )}

      {toastMsg &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="status"
            className="fixed right-4 bottom-4 z-50 flex animate-rise-in items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 shadow-lg"
          >
            <Check className="size-4 shrink-0 text-emerald-700" strokeWidth={2} />
            <span>{toastMsg}</span>
            <Link href="/team" className="ml-1 font-medium underline underline-offset-2">
              Lihat Tim
            </Link>
          </div>,
          document.body,
        )}
    </>
  );
}

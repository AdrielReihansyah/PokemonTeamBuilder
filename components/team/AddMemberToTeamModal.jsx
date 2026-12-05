"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { LoaderCircle, Plus, Sparkles, X } from "lucide-react";
import RoleBadge from "@/components/RoleBadge";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/lib/buttonStyles";
import { formatDexNumber, formatName, getArtworkUrl, getIdFromUrl } from "@/lib/pokeapi";
import { ROLES, ROLE_STYLES } from "@/lib/roles";
import { addMemberToTeamApi } from "@/lib/teamApi";

const FIELD_CLASS =
  "mt-1.5 w-full rounded-lg border border-stone-900/10 bg-white px-3 py-2 text-sm text-stone-900 transition-colors placeholder:text-stone-400 hover:border-stone-900/20 focus:border-dex-500 focus:outline-none";

const MAX_TEAM_SIZE = 6;

const CURATED_PICKS = [
  { pokemonId: 6, name: "charizard", role: "attacker", reason: "Serangan api & terbang kuat untuk finisher" },
  { pokemonId: 9, name: "blastoise", role: "defender", reason: "Defense & Sp. Def solid di lini depan" },
  { pokemonId: 25, name: "pikachu", role: "speedster", reason: "Speed tinggi untuk membuka tempo serangan" },
  { pokemonId: 39, name: "jigglypuff", role: "tank", reason: "HP besar untuk menyerap damage lawan" },
  { pokemonId: 12, name: "butterfree", role: "support", reason: "Efek status & fleksibilitas dukungan tim" },
  { pokemonId: 3, name: "venusaur", role: "attacker", reason: "Sp. Atk tinggi dengan ketahanan cukup baik" },
];

export default function AddMemberToTeamModal({ team, isOpen, onClose, onMemberAdded }) {
  const [tab, setTab] = useState("recommended");
  const [catalog, setCatalog] = useState([]);
  const [search, setSearch] = useState("");
  const [customId, setCustomId] = useState("");
  const [customName, setCustomName] = useState("");
  const [role, setRole] = useState("attacker");
  const [nickname, setNickname] = useState("");
  const [notes, setNotes] = useState("");
  const [busyKey, setBusyKey] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const isFull = team.members.length >= MAX_TEAM_SIZE;

  useEffect(() => {
    if (!isOpen || catalog.length > 0) return;
    let cancelled = false;

    fetch("https://pokeapi.co/api/v2/pokemon?limit=48")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Gagal memuat daftar Pokémon"))))
      .then(({ results }) => {
        if (cancelled) return;
        setCatalog(results.map(({ name, url }) => ({ pokemonId: getIdFromUrl(url), name })));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isOpen, catalog.length]);

  const presentRoles = useMemo(() => new Set(team.members.map((m) => m.role)), [team.members]);

  const sortedRecommendations = useMemo(() => {
    return [...CURATED_PICKS].sort((a, b) => {
      const aMissing = presentRoles.has(a.role) ? 1 : 0;
      const bMissing = presentRoles.has(b.role) ? 1 : 0;
      return aMissing - bMissing;
    });
  }, [presentRoles]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return catalog.slice(0, 18);
    return catalog.filter((item) => item.name.includes(q) || String(item.pokemonId) === q).slice(0, 18);
  }, [catalog, search]);

  if (!isOpen || typeof document === "undefined") return null;

  async function addPokemon({ pokemonId, name, chosenRole, chosenNickname = "", chosenNotes = "" }, key) {
    setBusyKey(key);
    setErrorMsg("");
    try {
      const added = await addMemberToTeamApi(team.id, {
        pokemonId: Number(pokemonId),
        name,
        role: chosenRole,
        nickname: chosenNickname,
        notes: chosenNotes,
      });
      onMemberAdded(team.id, added);
      if (key === "custom") {
        setCustomId("");
        setCustomName("");
        setNickname("");
        setNotes("");
      }
      onClose();
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setBusyKey(null);
    }
  }

  function handleCustomSubmit(event) {
    event.preventDefault();
    addPokemon(
      { pokemonId: customId, name: customName, chosenRole: role, chosenNickname: nickname, chosenNotes: notes },
      "custom",
    );
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-picker-title"
    >
      <div className="glass-panel flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden bg-white/95 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-stone-900/8 px-6 py-4">
          <div>
            <p className="font-mono text-xs text-stone-500 tabular-nums">
              {team.name} · {team.members.length}/{MAX_TEAM_SIZE} Pokémon
            </p>
            <h2 id="team-picker-title" className="text-lg font-semibold text-stone-900">
              Tambah anggota ke {team.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pop-up"
            className="rounded-lg p-1.5 text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="size-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex gap-2 border-b border-stone-900/8 px-6 py-3">
          <button
            type="button"
            onClick={() => setTab("recommended")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
              tab === "recommended"
                ? "bg-dex-500 text-white"
                : "border border-stone-900/10 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            <Sparkles className="size-3.5" strokeWidth={1.75} />
            Rekomendasi
          </button>
          <button
            type="button"
            onClick={() => setTab("free")}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
              tab === "free"
                ? "bg-stone-900 text-white"
                : "border border-stone-900/10 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            Bebas pilih Pokémon
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {errorMsg && (
            <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">
              {errorMsg}
            </div>
          )}

          {isFull && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
              Tim sudah mencapai batas ideal {MAX_TEAM_SIZE} Pokémon. Hapus salah satu anggota jika ingin mengganti.
            </div>
          )}

          {tab === "recommended" ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {sortedRecommendations.map((pick) => {
                const isNeeded = !presentRoles.has(pick.role);
                const key = `rec-${pick.pokemonId}`;
                const isBusy = busyKey === key;
                return (
                  <li
                    key={pick.pokemonId}
                    className="flex items-center gap-3 rounded-xl border border-stone-900/8 bg-white p-3"
                  >
                    <div className="relative size-14 shrink-0 rounded-lg bg-stone-100">
                      <Image
                        src={getArtworkUrl(pick.pokemonId)}
                        alt={formatName(pick.name)}
                        fill
                        sizes="56px"
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-medium text-stone-900">{formatName(pick.name)}</span>
                        {isNeeded && (
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800">
                            Dibutuhkan
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <RoleBadge role={pick.role} />
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-stone-500">{pick.reason}</p>
                    </div>
                    <button
                      type="button"
                      disabled={isFull || busyKey !== null}
                      onClick={() => addPokemon({ pokemonId: pick.pokemonId, name: pick.name, chosenRole: pick.role }, key)}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-dex-500 px-2.5 text-xs font-medium text-white transition-colors hover:bg-dex-600 disabled:opacity-50"
                    >
                      {isBusy ? <LoaderCircle className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
                      Pilih
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex flex-col gap-5">
              <div>
                <label className="text-sm text-stone-700">
                  Cari Pokémon cepat (ID atau nama)
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Ketik pikachu, charmander, atau angka 25..."
                    className={FIELD_CLASS}
                  />
                </label>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {filteredCatalog.map((item) => (
                    <button
                      key={item.pokemonId}
                      type="button"
                      onClick={() => {
                        setCustomId(String(item.pokemonId));
                        setCustomName(item.name);
                      }}
                      className={`flex items-center gap-2 rounded-xl border p-2 text-left text-xs transition-colors ${
                        customId === String(item.pokemonId)
                          ? "border-dex-500 bg-dex-50/70"
                          : "border-stone-900/8 bg-white hover:border-stone-900/20"
                      }`}
                    >
                      <Image
                        src={getArtworkUrl(item.pokemonId)}
                        alt={formatName(item.name)}
                        width={32}
                        height={32}
                        className="size-8 shrink-0 object-contain"
                      />
                      <span className="min-w-0 truncate font-medium text-stone-800">
                        {formatDexNumber(item.pokemonId)} {formatName(item.name)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleCustomSubmit} noValidate className="flex flex-col gap-3 border-t border-stone-900/8 pt-4">
                <p className="text-xs font-medium text-stone-700">Atau isi ID & nama Pokémon bebas:</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[6rem_1fr_1fr]">
                  <label className="text-xs text-stone-700">
                    ID Pokédex
                    <input
                      type="number"
                      min={1}
                      value={customId}
                      onChange={(event) => setCustomId(event.target.value)}
                      placeholder="150"
                      className={`${FIELD_CLASS} font-mono tabular-nums`}
                    />
                  </label>
                  <label className="text-xs text-stone-700">
                    Nama
                    <input
                      value={customName}
                      onChange={(event) => setCustomName(event.target.value)}
                      placeholder="mewtwo"
                      className={FIELD_CLASS}
                    />
                  </label>
                  <label className="text-xs text-stone-700">
                    Peran
                    <select value={role} onChange={(event) => setRole(event.target.value)} className={FIELD_CLASS}>
                      {ROLES.map((item) => (
                        <option key={item} value={item}>
                          {ROLE_STYLES[item].label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="text-xs text-stone-700">
                    Nickname (opsional)
                    <input
                      value={nickname}
                      onChange={(event) => setNickname(event.target.value)}
                      placeholder="Ace"
                      className={FIELD_CLASS}
                    />
                  </label>
                  <label className="text-xs text-stone-700">
                    Catatan (opsional)
                    <input
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      placeholder="Sweep late game"
                      className={FIELD_CLASS}
                    />
                  </label>
                </div>
                <div className="mt-1 flex justify-end gap-2">
                  <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
                    Tutup
                  </button>
                  <button type="submit" disabled={isFull || busyKey !== null} className={PRIMARY_BUTTON}>
                    {busyKey === "custom" ? (
                      <LoaderCircle className="size-4 animate-spin" strokeWidth={2} />
                    ) : (
                      <Plus className="size-4" strokeWidth={2} />
                    )}
                    Tambahkan ke {team.name}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

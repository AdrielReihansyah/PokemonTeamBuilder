"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { Camera, Check, Layers, LoaderCircle, ShieldCheck, User, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { updateProfileApi } from "@/lib/authApi";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/lib/buttonStyles";
import { getArtworkUrl } from "@/lib/pokeapi";
import { MAX_TEAM_SIZE } from "@/lib/roles";
import { fetchTeams } from "@/lib/teamApi";

const AVATAR_PRESETS = [
  { id: 25, label: "Pikachu" },
  { id: 6, label: "Charizard" },
  { id: 9, label: "Blastoise" },
  { id: 3, label: "Venusaur" },
  { id: 39, label: "Jigglypuff" },
  { id: 133, label: "Eevee" },
];

const FIELD_CLASS =
  "mt-1.5 w-full rounded-xl border border-stone-900/10 bg-white px-3.5 py-2.5 text-sm text-stone-900 transition-colors placeholder:text-stone-400 hover:border-stone-900/20 focus:border-dex-500 focus:outline-none";

function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Format gambar tidak didukung"));
      img.onload = () => {
        const maxSide = 256;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function ProfileModal({ isOpen, onClose, onSaved }) {
  const { user, setUser } = useAuth();
  const [tab, setTab] = useState("edit");
  const [name, setName] = useState(user?.name ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [teams, setTeams] = useState([]);
  const [isLoadingTeams, setIsLoadingTeams] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen || !user) return;
    let cancelled = false;

    const resetTimer = setTimeout(() => {
      setTab("edit");
      setName(user.name ?? "");
      setAvatarUrl(user.avatarUrl ?? "");
      setErrorMsg("");
      setIsLoadingTeams(true);
    }, 0);

    fetchTeams()
      .then((list) => {
        if (!cancelled) setTeams(list);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsLoadingTeams(false);
      });

    return () => {
      cancelled = true;
      clearTimeout(resetTimer);
    };
  }, [isOpen, user]);

  if (!isOpen || !user || typeof document === "undefined") return null;

  const totalPokemon = teams.reduce((sum, team) => sum + team.members.length, 0);

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file);
      setAvatarUrl(dataUrl);
      setErrorMsg("");
    } catch (error) {
      setErrorMsg(error.message);
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMsg("");

    try {
      const result = await updateProfileApi({ name, avatarUrl });
      setUser(result.user);
      onClose();
      onSaved?.("Profil berhasil diperbarui");
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="glass-panel flex max-h-[90dvh] w-full max-w-2xl animate-rise-in flex-col overflow-hidden border-stone-900/10 bg-white/95 shadow-[0_28px_60px_-20px_rgb(28_25_23/0.35)]">
        <div className="flex items-center justify-between border-b border-stone-900/8 px-6 py-4">
          <div>
            <p className="font-mono text-[11px] text-stone-500">TRAINER STUDIO</p>
            <h2 id="profile-modal-title" className="text-lg font-semibold text-stone-900">
              Profil &amp; Tim Saya
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pop-up profil"
            className="rounded-lg p-1.5 text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="size-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="border-b border-stone-900/8 bg-stone-50/70 px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-900/8 bg-white p-4 shadow-[0_2px_0_rgb(28_25_23/0.05)]">
            <div className="flex items-center gap-3.5">
              <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-stone-900/10 bg-stone-100 shadow-xs">
                {avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={avatarUrl} alt={name || "Foto profil"} className="size-full object-cover" />
                ) : (
                  <User className="size-6 text-stone-400" strokeWidth={1.5} />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate font-semibold text-stone-900">{name.trim() || user.name}</p>
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800">
                    <ShieldCheck className="size-3" strokeWidth={2} />
                    Aktif
                  </span>
                </div>
                <p className="truncate font-mono text-xs text-stone-500">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 border-t border-stone-900/6 pt-3 sm:border-t-0 sm:pt-0">
              <div className="text-right">
                <p className="font-mono text-base font-semibold text-stone-900 tabular-nums">{teams.length}</p>
                <p className="text-[11px] text-stone-500">Tim dibuat</p>
              </div>
              <div className="h-7 w-px bg-stone-900/10" />
              <div className="text-right">
                <p className="font-mono text-base font-semibold text-stone-900 tabular-nums">{totalPokemon}</p>
                <p className="text-[11px] text-stone-500">Total Pokémon</p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex gap-1.5 rounded-xl bg-stone-200/70 p-1">
            <button
              type="button"
              onClick={() => setTab("edit")}
              className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                tab === "edit" ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Edit Nama &amp; Foto
            </button>
            <button
              type="button"
              onClick={() => setTab("teams")}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                tab === "teams" ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <Layers className="size-3.5" strokeWidth={1.75} />
              Tim Saya ({teams.length})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {errorMsg && (
            <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {errorMsg}
            </div>
          )}

          {tab === "edit" ? (
            <form onSubmit={handleSave} noValidate className="flex flex-col gap-5">
              <div>
                <p className="text-sm font-medium text-stone-800">Foto Profil</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-stone-900/10 bg-white px-3.5 text-xs font-medium text-stone-800 shadow-[0_2px_0_rgb(28_25_23/0.05)] transition-colors hover:bg-stone-50">
                    <Camera className="size-3.5 text-dex-600" strokeWidth={1.75} />
                    Upload Foto dari Perangkat
                    <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setAvatarUrl("")}
                      className="h-9 rounded-xl px-3 text-xs font-medium text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900"
                    >
                      Hapus foto
                    </button>
                  )}
                </div>

                <p className="mt-3 text-xs text-stone-500">Atau pilih avatar Pokémon:</p>
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {AVATAR_PRESETS.map((preset) => {
                    const presetUrl = getArtworkUrl(preset.id);
                    const selected = avatarUrl === presetUrl;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setAvatarUrl(presetUrl)}
                        title={preset.label}
                        className={`relative flex aspect-square items-center justify-center rounded-xl border p-1.5 transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-0.5 ${
                          selected
                            ? "border-dex-500 bg-dex-50 shadow-[0_2px_0_#a52208]"
                            : "border-stone-900/10 bg-white shadow-[0_2px_0_rgb(28_25_23/0.04)] hover:border-stone-900/25"
                        }`}
                      >
                        <Image src={presetUrl} alt={preset.label} fill sizes="56px" className="object-contain p-1.5" />
                        {selected && (
                          <span className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-dex-500 text-white">
                            <Check className="size-2.5" strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="text-sm font-medium text-stone-800">
                Nama Trainer
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={40}
                  placeholder="Nama Trainer"
                  className={FIELD_CLASS}
                />
              </label>

              <div className="flex justify-end gap-2 border-t border-stone-900/8 pt-4">
                <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
                  Batal
                </button>
                <button type="submit" disabled={isSaving} className={PRIMARY_BUTTON}>
                  {isSaving && <LoaderCircle className="size-4 animate-spin" strokeWidth={2} />}
                  Simpan Profil
                </button>
              </div>
            </form>
          ) : (
            <div>
              {isLoadingTeams ? (
                <div className="skeleton h-28 w-full" />
              ) : teams.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-900/12 bg-stone-50 p-8 text-center">
                  <p className="text-sm font-medium text-stone-800">Belum ada tim yang dibuat</p>
                  <p className="mt-1 text-xs text-stone-500">Buat tim pertamamu di halaman Tim Saya.</p>
                  <Link href="/team" onClick={onClose} className={`mt-4 ${PRIMARY_BUTTON}`}>
                    Buka Tim Saya
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {teams.map((team) => {
                      const pct = Math.min(100, Math.round((team.members.length / MAX_TEAM_SIZE) * 100));
                      return (
                        <li
                          key={team.id}
                          className="flex flex-col justify-between rounded-2xl border border-stone-900/8 bg-white p-4 shadow-[0_2px_0_rgb(28_25_23/0.04)]"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="truncate font-medium text-stone-900">{team.name}</span>
                            <span className="font-mono text-xs text-stone-500 tabular-nums">
                              {team.members.length}/{MAX_TEAM_SIZE}
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200">
                            <div className="h-full rounded-full bg-dex-500" style={{ width: `${pct}%` }} />
                          </div>
                          {team.members.length > 0 ? (
                            <div className="mt-3 flex -space-x-1.5">
                              {team.members.map((member) => (
                                <Image
                                  key={member.id}
                                  src={getArtworkUrl(member.pokemonId)}
                                  alt={member.name}
                                  width={28}
                                  height={28}
                                  className="size-7 rounded-full border border-white bg-stone-100 object-contain"
                                />
                              ))}
                            </div>
                          ) : (
                            <p className="mt-3 text-xs text-stone-400">Belum ada Pokémon</p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  <div className="flex justify-end">
                    <Link href="/team" onClick={onClose} className={PRIMARY_BUTTON}>
                      Kelola di Tim Saya
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

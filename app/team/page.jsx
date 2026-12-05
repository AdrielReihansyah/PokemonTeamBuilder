"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Lock } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import ConfirmModal from "@/components/team/ConfirmModal";
import CreateTeamForm from "@/components/team/CreateTeamForm";
import EmptyTeam from "@/components/team/EmptyTeam";
import TeamDetailPanel from "@/components/team/TeamDetailPanel";
import Toast from "@/components/team/Toast";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/lib/buttonStyles";
import { getArtworkUrl } from "@/lib/pokeapi";
import { deleteTeamApi, fetchTeams } from "@/lib/teamApi";

const MAX_TEAM_SIZE = 6;

function TeamListSkeleton() {
  return (
    <ul role="status" aria-label="Memuat daftar tim" className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: 2 }, (_, index) => (
        <li key={index} className="glass-panel p-5">
          <div className="skeleton h-5 w-1/2" />
          <div className="skeleton mt-3 h-4 w-3/4" />
          <div className="skeleton mt-4 h-2 w-full" />
        </li>
      ))}
    </ul>
  );
}

export default function TeamPage() {
  const { user, isAuthLoading } = useAuth();
  const [teams, setTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState(null);
  const [loadState, setLoadState] = useState("loading");
  const [toast, setToast] = useState(null);
  const [teamToDelete, setTeamToDelete] = useState(null);
  const [isDeletingTeam, setIsDeletingTeam] = useState(false);

  const showToast = useCallback((tone, message) => setToast({ id: Date.now(), tone, message }), []);
  const showError = useCallback((message) => showToast("error", message), [showToast]);
  const dismissToast = useCallback(() => setToast(null), []);

  const runFetchTeams = useCallback(
    (signal) =>
      fetchTeams({ signal }).then(
        (list) => {
          setTeams(list);
          setSelectedTeamId((current) => {
            if (current && list.some((t) => t.id === current)) return current;
            return list[0]?.id ?? null;
          });
          setLoadState("ready");
        },
        (error) => {
          if (error.name === "AbortError") return;
          setLoadState("failed");
          showError(error.message);
        },
      ),
    [showError],
  );

  useEffect(() => {
    if (isAuthLoading || !user) return;
    const controller = new AbortController();
    runFetchTeams(controller.signal);
    return () => controller.abort();
  }, [isAuthLoading, user, runFetchTeams]);

  function retryLoad() {
    setLoadState("loading");
    runFetchTeams();
  }

  function handleTeamCreated(newTeam) {
    setTeams((current) => [...current, newTeam]);
    setSelectedTeamId(newTeam.id);
    showToast("success", `${newTeam.name} berhasil dibuat`);
  }

  async function confirmDeleteTeam() {
    if (!teamToDelete) return;
    setIsDeletingTeam(true);
    try {
      await deleteTeamApi(teamToDelete.id);
      setTeams((current) => {
        const next = current.filter((item) => item.id !== teamToDelete.id);
        setSelectedTeamId((sel) => (sel === teamToDelete.id ? (next[0]?.id ?? null) : sel));
        return next;
      });
      showToast("success", `${teamToDelete.name} dihapus`);
      setTeamToDelete(null);
    } catch (error) {
      showError(error.message);
    } finally {
      setIsDeletingTeam(false);
    }
  }

  function handleMemberAdded(teamId, newMember) {
    setTeams((current) =>
      current.map((team) => (team.id === teamId ? { ...team, members: [...team.members, newMember] } : team)),
    );
    showToast("success", `${newMember.nickname || newMember.name} masuk ke tim`);
  }

  function handleMemberUpdated(teamId, updatedMember) {
    setTeams((current) =>
      current.map((team) =>
        team.id === teamId
          ? {
              ...team,
              members: team.members.map((m) => (m.id === updatedMember.id ? updatedMember : m)),
            }
          : team,
      ),
    );
    showToast("success", `Peran ${updatedMember.nickname || updatedMember.name} berhasil diubah`);
  }

  function handleMemberRemoved(teamId, memberId) {
    setTeams((current) =>
      current.map((team) =>
        team.id === teamId ? { ...team, members: team.members.filter((m) => m.id !== memberId) } : team,
      ),
    );
    showToast("success", "Pokémon berhasil dihapus dari tim");
  }

  const selectedTeam = teams.find((team) => team.id === selectedTeamId) ?? null;

  if (isAuthLoading) {
    return <TeamListSkeleton />;
  }

  if (!user) {
    return (
      <section className="glass-panel mx-auto mt-8 max-w-lg p-8 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-dex-50 text-dex-600">
          <Lock className="size-5" strokeWidth={1.75} />
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-stone-900">
          Masuk dulu untuk membuat tim
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Buat akun Trainer atau masuk terlebih dahulu agar tim Pokémon yang kamu susun tersimpan permanen.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/auth?mode=login" className={PRIMARY_BUTTON}>
            Masuk
          </Link>
          <Link href="/auth?mode=register" className={SECONDARY_BUTTON}>
            Daftar Akun
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <header className="max-w-2xl">
        <p className="font-mono text-sm text-stone-500 tabular-nums">
          {loadState === "ready" ? `${teams.length} tim · ideal ${MAX_TEAM_SIZE} Pokémon/tim` : "Memuat tim"}
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-stone-900">Tim Saya</h1>
        <p className="mt-2 text-stone-600">
          Buat tim di sebelah kiri, lalu klik salah satu tim di kanan untuk melihat instruksi, rekomendasi build, dan
          susunan Pokémon.
        </p>
      </header>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[22rem_1fr]">
        <div className="lg:sticky lg:top-24">
          <CreateTeamForm
            nextTeamNumber={teams.length + 1}
            onCreated={handleTeamCreated}
            onError={showError}
          />
        </div>

        <div className="flex flex-col gap-6">
          {loadState === "loading" && <TeamListSkeleton />}
          {loadState === "failed" && (
            <div className="glass-panel p-8 text-center">
              <p className="text-stone-700">Daftar tim gagal dimuat.</p>
              <button type="button" onClick={retryLoad} className={`mt-4 ${SECONDARY_BUTTON}`}>
                Coba Lagi
              </button>
            </div>
          )}
          {loadState === "ready" && teams.length === 0 && <EmptyTeam />}
          {loadState === "ready" && teams.length > 0 && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                {teams.map((team) => {
                  const isSelected = team.id === selectedTeam?.id;
                  return (
                    <button
                      key={team.id}
                      type="button"
                      onClick={() => setSelectedTeamId(team.id)}
                      className={`glass-panel flex items-center justify-between gap-3 p-4 text-left transition-[border-color,box-shadow,background-color,transform] duration-150 ${
                        isSelected
                          ? "-translate-y-0.5 border-dex-500 bg-white shadow-[0_3px_0_#a52208,0_14px_28px_-14px_rgb(227_53_13/0.28)]"
                          : "border-stone-900/10 bg-white/80 shadow-[0_2px_0_rgb(28_25_23/0.05)] hover:-translate-y-0.5 hover:border-stone-900/20 hover:bg-white"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-medium text-stone-900">{team.name}</p>
                          {team.members.length >= MAX_TEAM_SIZE && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800">
                              Lengkap
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 font-mono text-xs text-stone-500 tabular-nums">
                          {team.members.length}/{MAX_TEAM_SIZE} Pokémon
                        </p>
                        {team.members.length > 0 && (
                          <div className="mt-2 flex -space-x-1.5">
                            {team.members.map((member) => (
                              <Image
                                key={member.id}
                                src={getArtworkUrl(member.pokemonId)}
                                alt={member.name}
                                width={24}
                                height={24}
                                className="size-6 rounded-full border border-white bg-stone-100 object-contain"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                      <ChevronRight
                        className={`size-4 shrink-0 transition-transform ${
                          isSelected ? "translate-x-0.5 text-dex-600" : "text-stone-400"
                        }`}
                        strokeWidth={1.75}
                      />
                    </button>
                  );
                })}
              </div>

              {selectedTeam && (
                <TeamDetailPanel
                  team={selectedTeam}
                  onMemberAdded={handleMemberAdded}
                  onMemberUpdated={handleMemberUpdated}
                  onMemberRemoved={handleMemberRemoved}
                  onDeleteTeam={(team) => setTeamToDelete(team)}
                  onError={showError}
                />
              )}
            </>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(teamToDelete)}
        title={`Hapus "${teamToDelete?.name}"?`}
        description={
          teamToDelete?.members.length
            ? `Tim ini berisi ${teamToDelete.members.length} Pokémon. Semua anggota di dalamnya juga akan ikut terhapus.`
            : "Tim yang dihapus tidak dapat dikembalikan."
        }
        confirmLabel="Ya, Hapus Tim"
        tone="danger"
        isBusy={isDeletingTeam}
        onConfirm={confirmDeleteTeam}
        onCancel={() => setTeamToDelete(null)}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </section>
  );
}

import { MAX_TEAM_SIZE } from "./roles.js";

// Ideal 6-slot composition guidance used in /team when a user opens a team.
export function getBuildRecommendations(members) {
  const count = members.length;
  const countsByRole = members.reduce((acc, member) => {
    acc[member.role] = (acc[member.role] ?? 0) + 1;
    return acc;
  }, {});

  const tips = [];

  if (count === 0) {
    tips.push({
      title: "Mulai dari inti serangan",
      detail: "Tambahkan 1–2 Attacker atau Speedster dari Pokédex sebagai sumber damage utama.",
    });
    tips.push({
      title: "Siapkan penahan lini depan",
      detail: "Sertakan minimal 1 Tank atau Defender agar tim tahan menghadapi serangan awal.",
    });
    return {
      status: "Kosong",
      summary: `Ideal 1 tim berisi maksimal ${MAX_TEAM_SIZE} Pokémon dengan kombinasi serangan, pertahanan, dan support.`,
      countsByRole,
      tips,
    };
  }

  const hasOffense = (countsByRole.attacker ?? 0) + (countsByRole.speedster ?? 0) > 0;
  const hasFrontline = (countsByRole.tank ?? 0) + (countsByRole.defender ?? 0) > 0;
  const hasSupport = (countsByRole.support ?? 0) > 0;

  if (!hasOffense) {
    tips.push({
      title: "Kurang daya serang",
      detail: "Tambahkan Attacker atau Speedster (mis. Charizard, Pikachu) agar tim bisa menekan lawan.",
    });
  }
  if (!hasFrontline) {
    tips.push({
      title: "Butuh Tank / Defender",
      detail: "Belum ada penahan damage. Pertimbangkan Blastoise, Venusaur, atau Snorlax sebagai Defender/Tank.",
    });
  }
  if (!hasSupport) {
    tips.push({
      title: "Pertimbangkan Support",
      detail: "Tambahkan 1 Support untuk menjaga sustain, status effect, atau kontrol tempo tim.",
    });
  }
  if (count < MAX_TEAM_SIZE) {
    tips.push({
      title: `Lengkapi ${MAX_TEAM_SIZE - count} slot tersisa`,
      detail: `Kapasitas ideal 1 tim adalah ${MAX_TEAM_SIZE} Pokémon agar cakupan tipe elemen lebih merata.`,
    });
  }
  if (tips.length === 0) {
    tips.push({
      title: "Komposisi seimbang",
      detail: `Semua ${MAX_TEAM_SIZE} slot terisi dengan peran ofensif, pertahanan, dan support yang lengkap.`,
    });
  }

  return {
    status: count === MAX_TEAM_SIZE && hasOffense && hasFrontline ? "Ideal" : "Perlu dilengkapi",
    summary: `${count} dari ${MAX_TEAM_SIZE} slot ideal terisi.`,
    countsByRole,
    tips,
  };
}

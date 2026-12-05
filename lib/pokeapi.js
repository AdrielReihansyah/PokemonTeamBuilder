const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2";

// Pola regex untuk mengambil angka ID dari URL PokeAPI seperti ".../pokemon/25/".
const ID_FROM_URL_PATTERN = /\/pokemon\/(\d+)\/?$/;

/** Mengekstrak ID numerik Pokémon dari string URL daftar PokeAPI. */
export function getIdFromUrl(url) {
  const match = url.match(ID_FROM_URL_PATTERN);
  if (!match) throw new Error(`Cannot read a Pokémon id from "${url}"`);
  return Number(match[1]);
}

/** Menghasilkan URL gambar official artwork resolusi tinggi berdasarkan ID Pokédex. */
export function getArtworkUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

/** Memformat ID Pokédex menjadi tiga digit dengan awalan "#", misalnya 1 -> "#001". */
export function formatDexNumber(id) {
  return `#${String(id).padStart(3, "0")}`;
}

/** Mengubah nama slug PokeAPI (mis. "mr-mime") menjadi huruf kapital tiap kata ("Mr Mime"). */
export function formatName(name) {
  return name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/**
 * Mengambil detail satu Pokémon dari PokeAPI.
 * Mengembalikan null jika 404 agar halaman memanggil notFound(), dan melempar error jika gagal jaringan.
 */
export async function fetchPokemon(idOrName) {
  const response = await fetch(`${POKEAPI_BASE_URL}/pokemon/${idOrName}`, { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`PokeAPI responded ${response.status} for Pokémon "${idOrName}"`);
  return response.json();
}

/** Mengambil daftar awal Pokémon (id + name) dari PokeAPI sebanyak `limit`. */
export async function fetchPokemonList(limit) {
  const response = await fetch(`${POKEAPI_BASE_URL}/pokemon?limit=${limit}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`PokeAPI responded ${response.status} for the Pokémon list`);
  const { results } = await response.json();
  return results.map(({ name, url }) => ({ id: getIdFromUrl(url), name }));
}

export const STAT_DISPLAY = {
  hp: { label: "HP", barClassName: "bg-red-500" },
  attack: { label: "Attack", barClassName: "bg-orange-500" },
  defense: { label: "Defense", barClassName: "bg-yellow-400" },
  "special-attack": { label: "Sp. Atk", barClassName: "bg-blue-500" },
  "special-defense": { label: "Sp. Def", barClassName: "bg-green-500" },
  speed: { label: "Speed", barClassName: "bg-pink-500" },
};

// Nilai base stat tertinggi di gim (HP Blissey), dipakai sebagai skala penuh 100% progress bar.
export const MAX_BASE_STAT = 255;

/**
 * Mengklasifikasikan Pokémon secara otomatis ke salah satu dari 5 peran tim berdasarkan base stats,
 * agar pemain pemula langsung mengenali peran Attacker, Defender, Speedster, Support, dan Tank.
 */
export function inferPokemonRole(stats = []) {
  const byName = Object.fromEntries(stats.map(({ stat, base_stat }) => [stat.name, base_stat]));
  const hp = byName.hp ?? 0;
  const atk = byName.attack ?? 0;
  const def = byName.defense ?? 0;
  const spAtk = byName["special-attack"] ?? 0;
  const spDef = byName["special-defense"] ?? 0;
  const speed = byName.speed ?? 0;

  const offense = Math.max(atk, spAtk);
  const bulk = def + spDef;

  if (hp >= 80 || (hp >= 65 && bulk >= 140)) return "tank";
  if (speed >= 85 && speed >= offense) return "speedster";
  if (Math.max(def, spDef) >= 75 && Math.max(def, spDef) >= offense) return "defender";
  if (offense >= 70) return "attacker";
  return "support";
}

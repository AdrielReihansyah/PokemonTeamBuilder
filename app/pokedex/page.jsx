import { Suspense } from "react";
import PokedexCatalog from "@/components/PokedexCatalog";
import PokemonGridSkeleton from "@/components/PokemonGridSkeleton";
import { fetchPokemon, fetchPokemonList, inferPokemonRole } from "@/lib/pokeapi";
import { ROLES } from "@/lib/roles";

const POKEMON_POOL_SIZE = 151;
const POKEMON_PER_ROLE = 15;
const BATCH_SIZE = 30;

async function buildBalancedCatalog() {
  const entries = await fetchPokemonList(POKEMON_POOL_SIZE);
  const buckets = Object.fromEntries(ROLES.map((role) => [role, []]));
  const isFull = () => ROLES.every((role) => buckets[role].length >= POKEMON_PER_ROLE);

  // Fetch in batches and stop early once every role reaches 15 Pokémon.
  for (let i = 0; i < entries.length && !isFull(); i += BATCH_SIZE) {
    const slice = entries.slice(i, i + BATCH_SIZE);
    const detailed = await Promise.all(
      slice.map(async ({ id, name }) => {
        const details = await fetchPokemon(id);
        return {
          id,
          name,
          types: details?.types.map(({ type }) => type.name) ?? [],
          recommendedRole: inferPokemonRole(details?.stats),
        };
      }),
    );

    for (const pokemon of detailed) {
      const bucket = buckets[pokemon.recommendedRole];
      if (bucket && bucket.length < POKEMON_PER_ROLE) {
        bucket.push(pokemon);
      }
    }
  }

  return Object.values(buckets)
    .flat()
    .sort((a, b) => a.id - b.id);
}

// Cache the 75-Pokémon catalog in-memory on the server so /pokedex loads instantly after the first fetch.
// Failed fetches clear the cached promise so the error boundary's "Coba Lagi" button retries cleanly.
async function getPokedexEntries() {
  if (globalThis.__pokedexCatalog) return globalThis.__pokedexCatalog;

  if (!globalThis.__pokedexCatalogPromise) {
    globalThis.__pokedexCatalogPromise = buildBalancedCatalog()
      .then((catalog) => {
        globalThis.__pokedexCatalog = catalog;
        return catalog;
      })
      .catch((error) => {
        globalThis.__pokedexCatalogPromise = undefined;
        throw error;
      });
  }

  return globalThis.__pokedexCatalogPromise;
}

export const metadata = { title: "Pokédex · Pokémon Team Builder" };

async function PokedexGrid() {
  const entries = await getPokedexEntries();

  return <PokedexCatalog entries={entries} />;
}

export default function PokedexPage() {
  return (
    <section>
      <header className="max-w-xl">
        <p className="font-mono text-sm text-stone-500 tabular-nums">
          {POKEMON_PER_ROLE * ROLES.length} Pokémon · {POKEMON_PER_ROLE} per peran
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-stone-900">Pokédex</h1>
        <p className="mt-2 text-stone-600">
          Setiap peran berisi {POKEMON_PER_ROLE} Pokémon seimbang. Pilih kategori atau klik kartu untuk melihat stat
          dasarnya.
        </p>
      </header>
      <Suspense fallback={<PokemonGridSkeleton showHeader={false} />}>
        <PokedexGrid />
      </Suspense>
    </section>
  );
}

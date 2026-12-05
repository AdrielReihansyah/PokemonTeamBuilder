import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import AddToTeamButton from "@/components/AddToTeamButton";
import Pokemon3DStage from "@/components/pokedex/Pokemon3DStage";
import RoleBadge from "@/components/RoleBadge";
import StatBar from "@/components/StatBar";
import TypeBadge from "@/components/TypeBadge";
import { fetchPokemon, formatName, inferPokemonRole } from "@/lib/pokeapi";

function DetailSkeleton() {
  return (
    <div role="status" aria-label="Memuat detail Pokémon" className="mt-6 grid gap-6 lg:grid-cols-[1.08fr_1fr]">
      <div className="glass-panel skeleton aspect-square" />
      <div className="glass-panel flex flex-col gap-6 p-6 sm:p-8">
        <div className="skeleton h-10 w-48" />
        <div className="skeleton h-6 w-28" />
        <div className="skeleton h-40 w-full" />
        <div className="skeleton mt-auto h-11 w-full" />
      </div>
    </div>
  );
}

async function PokemonDetail({ params }) {
  const { id } = await params;
  const pokemon = await fetchPokemon(id);
  if (!pokemon) notFound();

  const displayName = formatName(pokemon.name);
  const recommendedRole = inferPokemonRole(pokemon.stats);
  const totalStats = pokemon.stats.reduce((sum, { base_stat }) => sum + base_stat, 0);

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.08fr_1fr]">
      <Pokemon3DStage
        id={pokemon.id}
        displayName={displayName}
        heightDecimeters={pokemon.height}
        weightHectograms={pokemon.weight}
      />

      <div className="glass-panel flex flex-col gap-7 border-stone-900/10 bg-white/85 p-6 shadow-[0_2px_0_rgb(28_25_23/0.05),0_20px_44px_-22px_rgb(28_25_23/0.18),inset_0_1px_0_rgb(255_255_255/0.95)] sm:p-8">
        <header>
          <p className="font-mono text-xs text-stone-500">PROFIL SPESIES &amp; PERAN</p>
          <h1 className="mt-1 text-4xl font-semibold tracking-tight text-stone-900">{displayName}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {pokemon.types.map(({ type }) => (
              <TypeBadge key={type.name} type={type.name} />
            ))}
            <span className="text-xs text-stone-400">·</span>
            <RoleBadge role={recommendedRole} />
          </div>
        </header>

        <section aria-labelledby="stats-heading">
          <div className="flex items-baseline justify-between">
            <h2 id="stats-heading" className="text-sm font-semibold text-stone-900">
              Base stats
            </h2>
            <span className="font-mono text-xs text-stone-500 tabular-nums">Total: {totalStats}</span>
          </div>
          <dl className="mt-4 flex flex-col gap-3">
            {pokemon.stats.map(({ stat, base_stat }) => (
              <StatBar key={stat.name} statName={stat.name} value={base_stat} />
            ))}
          </dl>
        </section>

        <section aria-labelledby="abilities-heading">
          <h2 id="abilities-heading" className="text-sm font-semibold text-stone-900">
            Abilities
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {pokemon.abilities.map(({ ability, is_hidden }) => (
              <li
                key={ability.name}
                className="rounded-xl border border-stone-900/8 bg-stone-50 px-3 py-1.5 text-sm text-stone-700 shadow-[0_1px_0_rgb(28_25_23/0.04)]"
              >
                {formatName(ability.name)}
                {is_hidden && <span className="ml-2 text-xs text-stone-500">tersembunyi</span>}
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-auto border-t border-stone-900/8 pt-5">
          <AddToTeamButton
            pokemonId={pokemon.id}
            pokemonName={pokemon.name}
            defaultRole={recommendedRole}
            variant="primary"
          />
        </div>
      </div>
    </div>
  );
}

export default function PokemonDetailPage({ params }) {
  return (
    <article className="animate-rise-in">
      <Link
        href="/pokedex"
        className="inline-flex items-center gap-2 rounded-xl border border-stone-900/8 bg-white/80 px-3.5 py-2 text-sm font-medium text-stone-700 shadow-[0_1px_0_rgb(28_25_23/0.05)] transition-colors hover:bg-white hover:text-stone-900"
      >
        <ArrowLeft className="size-4" strokeWidth={1.5} />
        Kembali ke Pokédex
      </Link>

      <Suspense fallback={<DetailSkeleton />}>
        <PokemonDetail params={params} />
      </Suspense>
    </article>
  );
}

"use client";

import ErrorState from "@/components/ErrorState";

export default function PokedexError({ error, retry }) {
  return <ErrorState error={error} retry={retry} title="Pokédex gagal dimuat" />;
}

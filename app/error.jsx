"use client";

import ErrorState from "@/components/ErrorState";

export default function RootError({ error, retry }) {
  return <ErrorState error={error} retry={retry} title="Halaman gagal dimuat" />;
}

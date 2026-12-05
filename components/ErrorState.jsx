"use client";

import { useEffect } from "react";
import { RotateCw, WifiOff } from "lucide-react";

// Shared by every error.js boundary. `retry` is the Next.js 16 prop that re-renders the failed segment.
export default function ErrorState({ error, retry, title }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="glass-panel mx-auto mt-12 max-w-md p-8 text-center">
      <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-dex-50 text-dex-600">
        <WifiOff className="size-6" strokeWidth={1.5} />
      </div>
      <h1 className="mt-4 text-lg font-medium text-stone-900">{title}</h1>
      <p className="mt-2 text-sm text-stone-600">
        Data dari PokeAPI belum bisa dimuat. Periksa koneksi internet, lalu coba lagi.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-stone-900 px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-stone-700 active:scale-[0.98]"
      >
        <RotateCw className="size-4" strokeWidth={1.5} />
        Coba Lagi
      </button>
    </div>
  );
}

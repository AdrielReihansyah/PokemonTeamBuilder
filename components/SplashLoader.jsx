"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import PokeBallMark from "@/components/PokeBallMark";

const MIN_SPLASH_MS = 5000;

// Shows on full page load / refresh for at least 5 seconds (and until page render + auth finish).
export default function SplashLoader() {
  const { isAuthLoading } = useAuth();
  const [isWindowLoaded, setIsWindowLoaded] = useState(false);
  const [isMinTimeDone, setIsMinTimeDone] = useState(false);
  const [phase, setPhase] = useState("visible");

  useEffect(() => {
    const minTimer = setTimeout(() => setIsMinTimeDone(true), MIN_SPLASH_MS);

    function markLoaded() {
      requestAnimationFrame(() => setIsWindowLoaded(true));
    }

    if (document.readyState === "complete") {
      markLoaded();
      return () => clearTimeout(minTimer);
    }

    window.addEventListener("load", markLoaded, { once: true });
    return () => {
      clearTimeout(minTimer);
      window.removeEventListener("load", markLoaded);
    };
  }, []);

  useEffect(() => {
    if (!isMinTimeDone || !isWindowLoaded || isAuthLoading || phase !== "visible") return;

    const fadeTimer = setTimeout(() => setPhase("fading"), 0);
    const hideTimer = setTimeout(() => setPhase("hidden"), 350);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [isMinTimeDone, isWindowLoaded, isAuthLoading, phase]);

  if (phase === "hidden") return null;

  return (
    <div
      aria-live="polite"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-stone-50 px-6 transition-opacity duration-350 ease-out ${
        phase === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="w-full max-w-xs text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-stone-900/8 bg-white shadow-sm">
          <PokeBallMark className="size-9 animate-spin text-stone-900 [animation-duration:1.4s]" />
        </div>

        <p className="mt-5 text-base font-semibold tracking-tight text-stone-900">
          Pokémon <span className="font-normal text-stone-500">Team Builder</span>
        </p>
        <p className="mt-1 font-mono text-xs text-stone-500">Menyiapkan Pokédex &amp; profil trainer</p>

        <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
          <div className="h-full w-full origin-left animate-[splash-progress_5000ms_linear_forwards] rounded-full bg-dex-500" />
        </div>
      </div>

      <style jsx>{`
        @keyframes splash-progress {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }
      `}</style>
    </div>
  );
}

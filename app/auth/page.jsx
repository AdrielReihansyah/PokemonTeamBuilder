"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LoaderCircle, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import PokeBallMark from "@/components/PokeBallMark";
import RoleBadge from "@/components/RoleBadge";
import { loginApi, registerApi } from "@/lib/authApi";
import { PRIMARY_BUTTON } from "@/lib/buttonStyles";
import { ROLES } from "@/lib/roles";

const FIELD_CLASS =
  "mt-1.5 w-full rounded-xl border border-stone-900/10 bg-white px-3.5 py-2.5 text-sm text-stone-900 transition-colors placeholder:text-stone-400 hover:border-stone-900/20 focus:border-dex-500 focus:outline-none";

function getPasswordStrength(password) {
  if (!password) return { label: "", percent: 0, color: "bg-stone-200" };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (score <= 1) return { label: "Lemah", percent: 33, color: "bg-red-500" };
  if (score === 2) return { label: "Cukup", percent: 66, color: "bg-amber-500" };
  return { label: "Kuat", percent: 100, color: "bg-emerald-500" };
}

function AuthFormView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";

  const { setUser } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const isRegister = mode === "register";
  const strength = getPasswordStrength(password);
  const previewName = name.trim() || (email.includes("@") ? email.split("@")[0] : "Trainer Baru");

  function switchMode(nextMode) {
    setMode(nextMode);
    setErrorMsg("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const result = isRegister
        ? await registerApi({ name, email, password })
        : await loginApi({ email, password });
      setUser(result.user);
      router.push("/team");
      router.refresh();
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mx-auto grid max-w-4xl items-center gap-8 py-4 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="glass-panel animate-rise-in p-6 sm:p-8">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`rounded-lg py-2 text-sm font-medium transition-colors ${
              !isRegister ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`rounded-lg py-2 text-sm font-medium transition-colors ${
              isRegister ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Daftar Akun
          </button>
        </div>

        <header className="mt-6">
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            {isRegister ? "Buat akun Trainer" : "Masuk ke akun Trainer"}
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {isRegister
              ? "Daftar agar tim Pokémon yang kamu susun tersimpan permanen."
              : "Masuk untuk membuka, membuat, dan mengelola tim Pokémon milikmu."}
          </p>
        </header>

        {errorMsg && (
          <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
          {isRegister && (
            <label className="text-sm text-stone-700">
              Nama Trainer
              <input
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Adriel"
                maxLength={40}
                className={FIELD_CLASS}
              />
            </label>
          )}

          <label className="text-sm text-stone-700">
            Email
            <input
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="trainer@contoh.com"
              className={FIELD_CLASS}
            />
          </label>

          <label className="text-sm text-stone-700">
            Password
            <div className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimal 6 karakter"
                className={`${FIELD_CLASS} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-stone-400 hover:text-stone-700"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {isRegister && password && (
              <div className="mt-2">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Kekuatan password</span>
                  <span>{strength.label}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-200">
                  <div
                    className={`h-full rounded-full transition-[width] duration-200 ${strength.color}`}
                    style={{ width: `${strength.percent}%` }}
                  />
                </div>
              </div>
            )}
          </label>

          <button type="submit" disabled={isSubmitting} className={`mt-2 w-full ${PRIMARY_BUTTON}`}>
            {isSubmitting && <LoaderCircle className="size-4 animate-spin" strokeWidth={2} />}
            {isRegister ? "Daftar & Mulai Susun Tim" : "Masuk ke Tim Saya"}
          </button>
        </form>
      </div>

      <aside className="glass-panel flex flex-col gap-5 p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-stone-500">KARTU TRAINER · PRATINJAU</span>
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
            <ShieldCheck className="size-3.5" strokeWidth={2} />
            Tersimpan
          </span>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-stone-900/8 bg-white p-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-stone-100">
            <PokeBallMark className="size-8 text-stone-900" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-stone-900">{previewName}</p>
            <p className="truncate font-mono text-xs text-stone-500">{email.trim() || "trainer@pokedex.id"}</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-stone-700">Hak akses setelah masuk</p>
          <ul className="mt-2.5 space-y-2 text-sm text-stone-600">
            <li>1. Buat banyak tim (kapasitas ideal 6 Pokémon per tim).</li>
            <li>2. Simpan tim secara permanen meski halaman di-refresh.</li>
            <li>3. Pilih Pokémon lewat rekomendasi build atau bebas pilih.</li>
          </ul>
        </div>

        <div className="border-t border-stone-900/8 pt-4">
          <p className="text-xs text-stone-500">Peran yang tersedia untuk setiap tim:</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ROLES.map((role) => (
              <RoleBadge key={role} role={role} />
            ))}
          </div>
        </div>
      </aside>
    </section>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="skeleton mx-auto h-96 max-w-4xl rounded-2xl" />}>
      <AuthFormView />
    </Suspense>
  );
}

import Image from "next/image";
import Link from "next/link";
import { Compass, Database, Layers } from "lucide-react";
import InteractiveDeckPreview from "@/components/home/InteractiveDeckPreview";
import RoleShowcase from "@/components/home/RoleShowcase";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/lib/buttonStyles";
import { getArtworkUrl } from "@/lib/pokeapi";

const CAPABILITIES = [
  {
    Icon: Compass,
    meta: "75 Pokémon · 15/peran",
    title: "Pokédex dengan klasifikasi peran",
    description:
      "Setiap Pokémon dikelompokkan otomatis ke Attacker, Defender, Speedster, Tank, atau Support agar pemain pemula langsung paham fungsinya.",
  },
  {
    Icon: Layers,
    meta: "Maksimal 6 slot/tim",
    title: "Multi-tim & rekomendasi build",
    description:
      "Buat beberapa tim sekaligus, isi lewat pop-up Rekomendasi atau Bebas Pilih, lalu pantau analisis komposisi peran secara langsung.",
  },
  {
    Icon: Database,
    meta: "PostgreSQL · Sesi Trainer",
    title: "Akun, profil, & data permanen",
    description:
      "Daftar akun Trainer, atur nama dan foto profil, serta simpan seluruh tim ke PostgreSQL agar aman meski halaman di-refresh.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-16">
      <section className="relative grid min-h-[calc(100dvh-13rem)] items-center gap-12 overflow-hidden rounded-3xl border border-stone-900/8 bg-stone-100/70 px-4 py-8 lg:grid-cols-[1fr_1.08fr] lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-3xl"
        >
          <div className="relative size-full [mask-image:radial-gradient(ellipse_at_center,black_70%,transparent_100%)]">
            <Image
              src={getArtworkUrl(6)}
              alt=""
              width={420}
              height={420}
              className="absolute -top-6 -left-8 size-72 animate-[drift-slow_7s_ease-in-out_infinite] object-contain opacity-60 blur-[2px] sm:size-96"
            />
            <Image
              src={getArtworkUrl(9)}
              alt=""
              width={420}
              height={420}
              className="absolute -right-6 -bottom-8 size-72 animate-[drift-alt_8s_ease-in-out_infinite] object-contain opacity-65 blur-[2px] sm:size-96"
            />
            <Image
              src={getArtworkUrl(25)}
              alt=""
              width={280}
              height={280}
              className="absolute top-6 right-[32%] size-48 animate-[drift-alt_6s_ease-in-out_infinite] object-contain opacity-65 blur-[1.5px]"
            />
            <Image
              src={getArtworkUrl(150)}
              alt=""
              width={320}
              height={320}
              className="absolute -bottom-6 left-[30%] size-56 animate-[drift-slow_9s_ease-in-out_infinite] object-contain opacity-55 blur-[2px]"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-stone-50/75 via-stone-50/25 to-transparent" />
        </div>

        <div className="relative z-10 animate-rise-in">
          <h1 className="text-4xl font-semibold tracking-tight text-balance text-stone-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
            Susun tim 6 Pokémon yang seimbang, bukan sekadar menebak
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-pretty text-stone-600 sm:text-lg">
            Jelajahi 75 Pokémon yang sudah dikelompokkan per peran, tambahkan lewat pop-up cepat ke tim pilihanmu, dan
            ikuti rekomendasi build otomatis.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/pokedex" className={PRIMARY_BUTTON}>
              Jelajahi Pokédex
            </Link>
            <Link href="/team" className={SECONDARY_BUTTON}>
              Kelola Tim Saya
            </Link>
          </div>
        </div>

        <div className="relative z-10 animate-rise-in [animation-delay:80ms]">
          <InteractiveDeckPreview />
        </div>
      </section>

      <section aria-labelledby="features-heading">
        <div className="max-w-xl">
          <p className="font-mono text-xs text-stone-500">ARSITEKTUR FITUR</p>
          <h2 id="features-heading" className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">
            Semua alat yang dibutuhkan dalam satu alur
          </h2>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {CAPABILITIES.map(({ Icon, meta, title, description }) => (
            <div
              key={title}
              className="glass-panel flex flex-col gap-3 p-6 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-18px_rgb(28_25_23/0.2)]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex size-10 items-center justify-center rounded-xl border border-stone-900/8 bg-white text-dex-600 shadow-[0_2px_0_rgb(28_25_23/0.05)]">
                  <Icon className="size-4.5" strokeWidth={1.75} />
                </div>
                <span className="font-mono text-[11px] text-stone-500">{meta}</span>
              </div>
              <h3 className="mt-1 font-medium text-stone-900">{title}</h3>
              <p className="text-sm leading-relaxed text-stone-600">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <RoleShowcase />
    </div>
  );
}

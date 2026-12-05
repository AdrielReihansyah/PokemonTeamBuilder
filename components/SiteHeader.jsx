"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Layers, LogOut, Menu, Settings, User, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import PokeBallMark from "@/components/PokeBallMark";
import ProfileModal from "@/components/ProfileModal";
import Toast from "@/components/team/Toast";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/pokedex", label: "Pokédex" },
  { href: "/team", label: "Tim Saya" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthLoading, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) return;
    function handleOutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isMenuOpen]);

  function isActiveRoute(href) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  async function handleLogout() {
    setIsMenuOpen(false);
    setIsMobileNavOpen(false);
    await logout();
    router.refresh();
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-stone-900/8 bg-stone-50/80 shadow-[0_1px_0_rgb(255_255_255/0.8),0_8px_24px_-16px_rgb(28_25_23/0.12)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="group flex items-center gap-2.5 rounded-xl font-medium text-stone-900">
            <span className="flex size-9 items-center justify-center rounded-xl border border-stone-900/10 bg-white shadow-[0_2px_0_rgb(28_25_23/0.07)] transition-transform duration-300 ease-out group-hover:[transform:perspective(200px)_rotateY(18deg)_rotateX(8deg)]">
              <PokeBallMark className="size-6 text-stone-900" />
            </span>
            <span className="tracking-tight">
              Pokémon <span className="text-stone-500">Team Builder</span>
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 rounded-2xl border border-stone-900/8 bg-stone-100/80 p-1 md:flex"
          >
            {NAV_LINKS.map(({ href, label }) => {
              const active = isActiveRoute(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition-[background-color,color,box-shadow] duration-150 ${
                    active
                      ? "bg-white text-stone-900 shadow-[0_1px_2px_rgb(28_25_23/0.08),inset_0_1px_0_rgb(255_255_255/0.9)]"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {isAuthLoading ? (
              <div className="skeleton h-9 w-28 rounded-xl" />
            ) : user ? (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  aria-expanded={isMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex h-9 items-center gap-2 rounded-xl border border-stone-900/10 bg-white px-2.5 text-xs font-medium text-stone-800 shadow-[0_2px_0_rgb(28_25_23/0.06)] transition-[background-color,transform] hover:bg-stone-50 active:translate-y-[1px]"
                >
                  <span className="relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-stone-100">
                    {user.avatarUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={user.avatarUrl} alt={user.name} className="size-full object-cover" />
                    ) : (
                      <User className="size-3.5 text-dex-600" strokeWidth={1.75} />
                    )}
                  </span>
                  <span className="hidden max-w-28 truncate sm:inline">{user.name}</span>
                  <ChevronDown className="size-3.5 text-stone-400" strokeWidth={1.75} />
                </button>

                {isMenuOpen && (
                  <div
                    role="menu"
                    className="glass-panel absolute right-0 mt-2 w-52 animate-rise-in overflow-hidden bg-white/95 p-1.5 shadow-xl"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsMenuOpen(false);
                        setIsProfileOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-stone-700 transition-colors hover:bg-stone-100 hover:text-stone-900"
                    >
                      <Settings className="size-4 text-stone-500" strokeWidth={1.5} />
                      Pengaturan Profil
                    </button>
                    <Link
                      href="/team"
                      role="menuitem"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-stone-700 transition-colors hover:bg-stone-100 hover:text-stone-900"
                    >
                      <Layers className="size-4 text-stone-500" strokeWidth={1.5} />
                      Tim Saya
                    </Link>
                    <div className="my-1 border-t border-stone-900/8" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-red-700 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="size-4" strokeWidth={1.5} />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-1.5 sm:flex">
                <Link
                  href="/auth?mode=login"
                  className="inline-flex h-9 items-center rounded-xl px-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-900/5 hover:text-stone-900"
                >
                  Masuk
                </Link>
                <Link
                  href="/auth?mode=register"
                  className="inline-flex h-9 items-center rounded-xl bg-dex-500 px-3.5 text-sm font-medium text-white shadow-[0_2px_0_#a52208] transition-[background-color,transform] hover:bg-dex-600 active:translate-y-[1px]"
                >
                  Daftar
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsMobileNavOpen((prev) => !prev)}
              aria-expanded={isMobileNavOpen}
              aria-label="Toggle menu navigasi"
              className="flex size-9 items-center justify-center rounded-xl border border-stone-900/10 bg-white text-stone-700 transition-colors hover:bg-stone-50 md:hidden"
            >
              {isMobileNavOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {isMobileNavOpen && (
          <div className="border-t border-stone-900/8 bg-stone-50/95 px-4 py-4 backdrop-blur-md md:hidden">
            <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
              {NAV_LINKS.map(({ href, label }) => {
                const active = isActiveRoute(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setIsMobileNavOpen(false)}
                    className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:bg-white/70"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
            {!user && !isAuthLoading && (
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-stone-900/8 pt-3 sm:hidden">
                <Link
                  href="/auth?mode=login"
                  onClick={() => setIsMobileNavOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-stone-900/10 bg-white text-sm font-medium text-stone-800"
                >
                  Masuk
                </Link>
                <Link
                  href="/auth?mode=register"
                  onClick={() => setIsMobileNavOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-dex-500 text-sm font-medium text-white shadow-[0_2px_0_#a52208]"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        onSaved={(message) => setToast({ id: Date.now(), tone: "success", message })}
      />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}

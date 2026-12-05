import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SplashLoader from "@/components/SplashLoader";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata = {
  title: "Pokémon Team Builder",
  description: "Jelajahi Pokédex dan susun tim enam Pokémon lengkap dengan peran dan catatan strategi.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <AuthProvider>
          <SplashLoader />
          <Suspense fallback={<header className="h-16 border-b border-stone-900/8 bg-stone-50/80" />}>
            <SiteHeader />
          </Suspense>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-16 sm:px-6">{children}</main>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}

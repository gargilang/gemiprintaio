"use client";

import { halamanInformasi } from "@/lib/halaman-publik";
import type { Metadata } from "next";
import "./globals.css";
import MainShell from "@/components/MainShell";
import IndonesianNativeValidity from "@/components/IndonesianNativeValidity";
import ThemeProvider from "@/components/ThemeProvider";
import ThemeScript from "@/components/ThemeScript";
import { usePathname } from "next/navigation";
import { useAutoSync } from "@/hooks/use-auto-sync";
import { useAppUpdater } from "@/hooks/use-app-updater";
import { SwrProvider } from "@/lib/swr-provider";

// export const metadata: Metadata = {
//   title: "app gemiprint",
//   description:
//     "Print shop management app with POS, inventory, and financial reports",
//   icons: {
//     icon: "/assets/images/logo-gemiprint-default.svg",
//   },
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  useAutoSync();
  useAppUpdater();

  // Halaman masuk, pengalihan awal, dan informasi publik tanpa bilah samping.
  const isAuthPage = pathname?.startsWith("/auth/");
  const isRootRedirect = pathname === "/" || pathname === "";

  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <ThemeScript />
        <title>app gemiprint</title>
        <meta
          name="description"
          content="Aplikasi manajemen untuk bisnis percetakan dengan POS, inventori, dan laporan keuangan"
        />
        <link rel="icon" href="/assets/images/logo-gemiprint-default.svg" />
      </head>
      <body suppressHydrationWarning>
        <IndonesianNativeValidity />
        <ThemeProvider>
          <SwrProvider>
            {isAuthPage || isRootRedirect || halamanInformasi(pathname) ? (
              children
            ) : (
              <MainShell>{children}</MainShell>
            )}
          </SwrProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

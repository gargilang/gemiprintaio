"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useFocusTrap } from "./useFocusTrap";
import { IkonMenu, IkonPanel, IkonPanahGrup, IkonTema } from "./icons/IkonNavigasi";
import { TutupIcon } from "./icons/ContentIcons";
import { LogoutIcon } from "./icons/PageIcons";
import {
  MENU_ENTRIES,
  PAGE_TITLE_MAP,
  canAccessPath,
  isMenuGroup,
  iterateMenuLeaves,
  type MenuItem,
} from "./menuConfig";
import { useTauriWindowClose } from "@/hooks/useTauriWindowClose";
import { useTheme } from "./ThemeProvider";
import PenandaSenin from "./PenandaSenin";
import StatusSinkronisasi from "./StatusSinkronisasi";
import KalkulatorMengambang from "./KalkulatorMengambang";
import PratinjauFakturMengambang from "./PratinjauFakturMengambang";
import { preparePrintHtml } from "@/lib/print-embed-client";
import {
  fetchSessionUser,
  getCachedSessionUser,
  logoutSession,
  type SessionUser,
} from "@/lib/client-session";

const SIDEBAR_COLLAPSED_KEY = "gemiprint_sidebar_collapsed";

export default function MainShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  // Jangan baca sessionStorage di useState; SSR dan client harus render nilai awal yang sama.
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  );
  const [ciutDesktop, setCiutDesktop] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [menuPonsel, setMenuPonsel] = useState(false);
  const sidebarCollapsed = ciutDesktop && !menuPonsel;
  const panelRef = useRef<HTMLElement>(null);
  useFocusTrap(panelRef, menuPonsel);

  useEffect(() => {
    if (!menuPonsel) return;
    const lebar = window.matchMedia?.("(min-width: 48rem)");
    const tutup = () => setMenuPonsel(false);
    const tanganiTombol = (e: KeyboardEvent) => {
      if (e.key === "Escape") tutup();
    };
    const gulirAwal = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lebar?.addEventListener("change", tutup);
    document.addEventListener("keydown", tanganiTombol);
    return () => {
      document.body.style.overflow = gulirAwal;
      lebar?.removeEventListener("change", tutup);
      document.removeEventListener("keydown", tanganiTombol);
    };
  }, [menuPonsel]);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [fakturPreview, setFakturPreview] = useState<{
    html: string;
    title: string;
    orientation?: "landscape" | "portrait";
  } | null>(null);

  // Event bus global untuk membuka preview faktur dari komponen mana pun.
  useEffect(() => {
    const handler = (e: Event) => {
      const { html, title, orientation } = (
        e as CustomEvent<{
          html: string;
          title: string;
          orientation?: "landscape" | "portrait";
        }>
      ).detail;
      void preparePrintHtml(html).then((embedded) => {
        setFakturPreview({ html: embedded, title, orientation });
      });
    };
    window.addEventListener("gemi:preview-faktur", handler);
    return () => window.removeEventListener("gemi:preview-faktur", handler);
  }, []);
  const navRef = useRef<HTMLElement>(null);

  const toggleSidebar = () => {
    setCiutDesktop(!ciutDesktop);
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, ciutDesktop ? "0" : "1");
    } catch {
      // Pilihan tetap berlaku sampai halaman dimuat ulang.
    }
  };

  const visibleLeaves = useMemo(
    () =>
      [...iterateMenuLeaves(MENU_ENTRIES)].filter((item) =>
        canAccessPath(user?.role, item.href),
      ),
    [user?.role],
  );

  // Bersihkan sesi saat window/app ditutup (Tauri + browser).
  useTauriWindowClose();

  useEffect(() => {
    let cancelled = false;

    const cached = getCachedSessionUser();
    if (cached?.aktif_status) {
      setUser(cached);
      setAuthReady(true);
    }

    (async () => {
      const userData = await fetchSessionUser();
      if (cancelled) return;
      if (!userData || !userData.aktif_status) {
        setUser(null);
        setAuthReady(true);
        router.push("/auth/login");
        return;
      }
      setUser(userData);
      setAuthReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  // Buka grup sidebar otomatis ketika route aktif berada di dalam grup itu.
  useEffect(() => {
    if (!pathname) return;
    for (const entry of MENU_ENTRIES) {
      if (!isMenuGroup(entry)) continue;
      const childActive = entry.children.some(
        (c) => pathname === c.href || pathname.startsWith(c.href + "/"),
      );
      if (childActive) {
        setExpandedGroups((prev) =>
          prev[entry.id] ? prev : { ...prev, [entry.id]: true },
        );
      }
    }
  }, [pathname]);

  // Guard role per route. Jika pengguna tidak boleh membuka route aktif,
  // arahkan kembali ke /beranda yang bisa dibuka semua role.
  useEffect(() => {
    if (!user || !pathname) return;
    if (pathname.startsWith("/auth/")) return;
    if (!canAccessPath(user.role, pathname)) {
      router.replace("/beranda");
    }
  }, [user, pathname, router]);

  // Navigasi baru dirender sesudah sesi siap. Pulihkan gulir saat kembali ke halaman.
  useLayoutEffect(() => {
    const el = navRef.current;
    if (!el) return;
    try {
      el.scrollTop = Number(sessionStorage.getItem("sidebarScroll")) || 0;
    } catch {
      // Peramban dapat menolak akses penyimpanan sesi.
    }
  }, [authReady, pathname, sidebarCollapsed, menuPonsel]);

  const computedTitle = useMemo(() => {
    if (!pathname) return "Beranda";
    const exact = PAGE_TITLE_MAP[pathname];
    if (exact) return exact;
    const found = Object.keys(PAGE_TITLE_MAP).find((k) =>
      pathname.startsWith(k),
    );
    return found ? PAGE_TITLE_MAP[found] : "Beranda";
  }, [pathname]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = `${computedTitle} — gemiprint`;
    }
  }, [computedTitle]);

  const { effective, setTheme } = useTheme();
  const toggleTheme = useCallback(() => {
    setTheme(effective === "dark" ? "light" : "dark");
  }, [effective, setTheme]);

  const handleLogout = useCallback(() => {
    void (async () => {
      await logoutSession();
      router.push("/auth/login");
    })();
  }, [router]);

  // Bantuan development: bersihkan sesi dengan Ctrl+Shift+L.
  // Hanya aktif di development; di production shortcut ini dimatikan
  // agar tidak terpicu tidak sengaja atau lewat XSS (re-auth phishing).
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === "L") {
        void logoutSession().then(() => router.push("/auth/login"));
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [router]);

  // Samakan output SSR dan hidrasi awal; tampilkan shell setelah mount + auth.
  if (!authReady || !user) {
    return null;
  }

  const isRouteActive = (href: string) =>
    pathname === href ||
    (href !== "/pengaturan" && Boolean(pathname?.startsWith(href + "/")));

  const labelMenu = menuPonsel
    ? "Tutup navigasi"
    : sidebarCollapsed
      ? "Perluas sidebar"
      : "Ciutkan sidebar";
  const labelTema = effective === "dark" ? "Mode Terang" : "Mode Gelap";
  const kelasBaris = (aktif: boolean) =>
    `flex w-full min-h-10 items-center rounded-full text-left text-[15px] leading-5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-cyan-400 ${
      sidebarCollapsed ? "justify-center" : "gap-4 px-3 py-2"
    } ${
      aktif
        ? "bg-slate-100 font-bold text-slate-950 dark:bg-white/10 dark:text-white"
        : "text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-white/[0.07]"
    }`;

  const kelasIkon =
    "grid size-[22px] shrink-0 place-items-center [&>svg]:size-full";
  const tautan = (item: MenuItem) => {
    const aktif = isRouteActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        title={item.label}
        aria-label={item.label}
        aria-current={aktif ? "page" : undefined}
        onClick={() => setMenuPonsel(false)}
        className={kelasBaris(aktif)}
      >
        <span aria-hidden="true" className={kelasIkon}>
          {item.icon}
        </span>
        {!sidebarCollapsed && <span>{item.label}</span>}
        {!sidebarCollapsed && item.href === "/senin" && user && (
          <PenandaSenin uid={user.id} />
        )}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex">
      {menuPonsel && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[90] bg-black/40 dark:bg-black/65 md:hidden"
          onClick={() => setMenuPonsel(false)}
        />
      )}
      <aside
        ref={panelRef}
        id="panel-navigasi"
        role={menuPonsel ? "dialog" : undefined}
        aria-modal={menuPonsel || undefined}
        aria-label="Navigasi utama"
        className={`fixed left-0 top-0 z-[91] h-dvh shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:sticky md:z-40 md:block motion-safe:transition-[width] motion-safe:duration-200 ${
          menuPonsel ? "block" : "hidden"
        } ${sidebarCollapsed ? "w-16" : "w-[17rem] max-w-[90vw]"}`}
      >
        <div className="flex h-full flex-col gap-3 px-2 py-3">
          <div
            className={`flex shrink-0 items-center gap-2 ${sidebarCollapsed ? "justify-center" : "px-2"}`}
          >
            {sidebarCollapsed ? (
              <div className="group relative grid size-10 place-items-center">
                <Image
                  src="/assets/images/logo-gemiprint-default.svg"
                  alt="gemiprint Logo"
                  width={40}
                  height={40}
                  className="size-9 shrink-0 transition-opacity duration-150 group-hover:opacity-0 group-focus-within:opacity-0"
                />
                <button
                  type="button"
                  onClick={toggleSidebar}
                  title={labelMenu}
                  aria-label={labelMenu}
                  aria-expanded={false}
                  className="absolute inset-0 grid size-10 place-items-center rounded-full text-slate-800 opacity-0 transition-opacity duration-150 hover:bg-slate-100 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 dark:text-slate-100 dark:hover:bg-white/10"
                >
                  <IkonPanel />
                </button>
              </div>
            ) : (
              <>
                <Image
                  src="/assets/images/logo-gemiprint-default.svg"
                  alt="gemiprint Logo"
                  width={40}
                  height={40}
                  className="size-9 shrink-0"
                />
                <span className="font-bauhaus text-2xl tracking-wide italic min-w-0 truncate">
                  <span className="text-[#00afef]">gemi</span>
                  <span className="text-[#0a1b3d] dark:text-slate-100">
                    print
                  </span>
                </span>
                <button
                  type="button"
                  onClick={
                    menuPonsel ? () => setMenuPonsel(false) : toggleSidebar
                  }
                  title={labelMenu}
                  aria-label={labelMenu}
                  aria-expanded={true}
                  className="ml-auto grid size-10 shrink-0 place-items-center rounded-full text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-white/10"
                >
                  {menuPonsel ? <TutupIcon size={22} /> : <IkonPanel />}
                </button>
              </>
            )}
          </div>
            <div className={`flex shrink-0 items-center gap-3 ${sidebarCollapsed ? "justify-center border-y border-slate-200 py-2 dark:border-slate-800" : "mx-1 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-700 dark:bg-slate-800/75"}`}>
              <div
                className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-100 font-bold text-blue-800 dark:bg-cyan-400/15 dark:text-cyan-200"
                title={user.nama_lengkap ? `${user.nama_lengkap} · @${user.nama_pengguna}` : user.nama_pengguna}
              >
                {(user.nama_lengkap || user.nama_pengguna).trim().split(/\s+/).slice(0,2).map(kata=>kata.charAt(0)).join("").toUpperCase() || "U"}
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="line-clamp-2 break-words text-base font-bold leading-tight text-slate-900 dark:text-slate-100" title={user.nama_lengkap || user.nama_pengguna}>
                    {user.nama_lengkap || user.nama_pengguna}
                  </div>
                  {user.nama_lengkap && user.nama_lengkap !== user.nama_pengguna && (
                    <div className="truncate text-sm text-slate-600 dark:text-slate-400">@{user.nama_pengguna}</div>
                  )}
                </div>
              )}
            </div>
          <nav
            aria-label="Menu aplikasi"
            ref={navRef}
            onScroll={(e) => {
              try {
                sessionStorage.setItem(
                  "sidebarScroll",
                  String(e.currentTarget.scrollTop),
                );
              } catch {
                // Navigasi tetap dapat digulir tanpa menyimpan posisinya.
              }
            }}
            className="min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain [scrollbar-width:thin] [scrollbar-color:var(--color-slate-300)_transparent] dark:[scrollbar-color:var(--color-slate-700)_transparent]"
          >
            {sidebarCollapsed
              ? visibleLeaves.map(tautan)
              : MENU_ENTRIES.map((entry) => {
                  if (!isMenuGroup(entry)) {
                    return canAccessPath(user.role, entry.href)
                      ? tautan(entry)
                      : null;
                  }
                  const terlihat = entry.children.filter((item) =>
                    canAccessPath(user.role, item.href),
                  );
                  if (!terlihat.length) return null;
                  const terbuka = expandedGroups[entry.id] ?? false;
                  const indeksAktif = terlihat.findIndex((item) =>
                    isRouteActive(item.href),
                  );
                  const aktif = indeksAktif >= 0;
                  const ujung = aktif ? indeksAktif : terlihat.length - 1;
                  return (
                    <div key={entry.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedGroups((grup) => ({
                            ...grup,
                            [entry.id]: !grup[entry.id],
                          }))
                        }
                        className={kelasBaris(aktif && !terbuka)}
                        aria-expanded={terbuka}
                      >
                        <span aria-hidden="true" className={kelasIkon}>
                          {entry.icon}
                        </span>
                        <span>{entry.label}</span>
                        <IkonPanahGrup
                          className={`ml-auto shrink-0 transition-transform motion-reduce:transition-none ${terbuka ? "rotate-180" : ""}`}
                        />
                      </button>
                      {terbuka && (
                        <div className="flex flex-col gap-0.5">
                          {terlihat.map((item, indeks) => (
                            <div key={item.href} className="relative pl-5">
                              {indeks <= ujung && (
                                <span
                                  aria-hidden="true"
                                  className={`absolute left-3 w-2 border-l ${indeks === 0 ? "top-0" : "-top-0.5"} ${indeks === ujung ? "bottom-1/2 rounded-bl-lg border-b" : "bottom-0"} ${aktif ? "border-blue-500 dark:border-cyan-400" : "border-slate-300 dark:border-slate-600"}`}
                                />
                              )}
                              {tautan(item)}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
          </nav>

          <div className={`shrink-0 border-t border-slate-200 pt-3 dark:border-slate-800 ${sidebarCollapsed ? "" : "px-1"}`}>
            <div className={`flex items-center gap-1 text-sm font-semibold ${sidebarCollapsed ? "flex-col" : ""}`}>
              <button
                type="button"
                onClick={toggleTheme}
                title={labelTema}
                aria-label={labelTema}
                className="flex min-h-10 min-w-10 flex-1 items-center justify-center gap-2 rounded-xl text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <IkonTema terang={effective === "dark"} />
                {!sidebarCollapsed && labelTema}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar"
                aria-label="Keluar"
                className="flex min-h-10 min-w-10 flex-1 items-center justify-center gap-2 rounded-xl text-slate-700 hover:bg-rose-50 hover:text-rose-700 dark:text-slate-300 dark:hover:bg-rose-950 dark:hover:text-rose-300"
              >
                <LogoutIcon size={20} />
                {!sidebarCollapsed && "Keluar"}
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Area konten */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Bilah alat ringkas tanpa mengulang judul halaman */}
        <header className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm sticky top-0 z-30 border-b border-gray-200/80 dark:border-slate-800">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex justify-between items-center gap-2">
            <div className="flex items-center">
              <button
                type="button"
                className="grid size-9 shrink-0 place-items-center rounded-full text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-white/10 md:hidden"
                aria-label="Buka navigasi"
                aria-expanded={menuPonsel}
                aria-controls="panel-navigasi"
                onClick={() => setMenuPonsel(true)}
              >
                <IkonMenu />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCalculatorOpen((open) => !open)}
                className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${
                  calculatorOpen
                    ? "bg-[#00afef] border-[#00afef] text-white shadow-sm"
                    : "bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-[#0a1b3d] dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-700"
                }`}
                title="Buka kalkulator"
                aria-label="Buka kalkulator"
                aria-pressed={calculatorOpen}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  aria-hidden
                >
                  <rect x="5" y="3" width="14" height="18" rx="2" />
                  <path d="M8 7h8M8 11h2M12 11h2M16 11h.01M8 15h2M12 15h2M16 15h.01M8 18h6" />
                </svg>
              </button>

              {/* Komponen status sinkronisasi */}
              <StatusSinkronisasi className="px-2.5 py-1 text-xs bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700" />
            </div>
          </div>
        </header>

        {user?.role === "demo" && (
          <div
            role="status"
            aria-label="Penanda mode demo"
            className="w-full bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-700/50"
          >
            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2.5">
              <svg
                className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                />
              </svg>
              <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                <span className="font-bold">Mode Demo — Data Simulasi</span>{" "}
                · Akses hanya baca. Anda dapat menelusuri seluruh fitur dan
                contoh transaksi fiktif, namun perubahan data tidak akan
                disimpan.
              </p>
            </div>
          </div>
        )}

        <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex-1 min-w-0">
          {children}
        </main>
      </div>

      <KalkulatorMengambang
        open={calculatorOpen}
        onClose={() => setCalculatorOpen(false)}
      />

      <PratinjauFakturMengambang
        open={fakturPreview !== null}
        html={fakturPreview?.html ?? ""}
        title={fakturPreview?.title ?? "Pratinjau Faktur"}
        orientation={fakturPreview?.orientation}
        onClose={() => setFakturPreview(null)}
      />
    </div>
  );
}

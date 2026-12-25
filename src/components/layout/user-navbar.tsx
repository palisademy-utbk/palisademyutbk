"use client";

import {
  Bell,"use client";

import {
  Bell,
  BookMarked,
  Brain,
  Check,
  ChevronDown,
  Crown,
  History,
  LayoutGrid,
  LogOut,
  Menu,
  Settings,
  User as UserIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Brand } from "@/components/layout/brand";
import { ROUTES } from "@/lib/constants";
import { cx, formatRelativeDay, getFirstName, getInitials } from "@/lib/utils";
import type { NotificationItem } from "@/services/stats-service";

/**
 * Navbar user (Bagian 5): sticky, putih, subtle border-bottom, blur saat scroll.
 * Menu: Beranda, TPS, Tes Literasi, Modul Latihan.
 * Kanan: ikon notifikasi, avatar Google, nama user, dropdown akun.
 */

interface UserNavbarProps {
  fullName: string | null;
  email: string | null;
  avatarUrl: string | null;
  isPremium: boolean;
  notifications: NotificationItem[];
  currentPath: string;
}

const NAV_ITEMS = [
  { label: "Beranda", href: ROUTES.dashboard, icon: LayoutGrid, match: ROUTES.dashboard },
  { label: "TPS", href: ROUTES.tps, icon: Brain, match: ROUTES.tps },
  { label: "Tes Literasi", href: ROUTES.literasi, icon: BookMarked, match: ROUTES.literasi },
  { label: "Modul Latihan", href: ROUTES.modul, icon: Crown, match: ROUTES.modul },
];

export function UserNavbar({
  fullName,
  email,
  avatarUrl,
  isPremium,
  notifications,
  currentPath,
}: UserNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const navbarInnerRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
    setNotifOpen(false);
  }, [pathname]);

  // Sisakan ruang layar aktual: toolbar browser, banner, dan orientasi HP
  // dapat mengubah posisi navbar. Panel tetap membuka ke bawah dan scroll
  // di dalam panel bila ruang di bawah navbar terbatas.
  useEffect(() => {
    if (!accountOpen && !notifOpen) return;

    const viewport = window.visualViewport;
    const updateMenuHeight = () => {
      const navbar = navbarInnerRef.current;
      if (!navbar) return;
      const viewportBottom = viewport
        ? viewport.offsetTop + viewport.height
        : window.innerHeight;
      const availableHeight = Math.max(0, viewportBottom - navbar.getBoundingClientRect().bottom - 20);
      navbar.style.setProperty("--pal-navbar-dropdown-max-height", `${availableHeight}px`);
    };

    updateMenuHeight();
    window.addEventListener("resize", updateMenuHeight);
    window.addEventListener("scroll", updateMenuHeight, { passive: true });
    viewport?.addEventListener("resize", updateMenuHeight);
    viewport?.addEventListener("scroll", updateMenuHeight);
    return () => {
      window.removeEventListener("resize", updateMenuHeight);
      window.removeEventListener("scroll", updateMenuHeight);
      viewport?.removeEventListener("resize", updateMenuHeight);
      viewport?.removeEventListener("scroll", updateMenuHeight);
    };
  }, [accountOpen, notifOpen]);

  // Tutup dropdown saat klik di luar (keyboard/mouse)
  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAccountOpen(false);
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } finally {
      router.push(ROUTES.home);
      router.refresh();
    }
  }

  const isActive = (match: string) =>
    currentPath === match || currentPath.startsWith(`${match}/`);

  return (
    <header className={cx("pal-navbar", scrolled && "pal-navbar--scrolled")}>
      <div className="pal-container">
        <div className="pal-navbar-inner position-relative" ref={navbarInnerRef}>
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="pal-nav-toggle d-lg-none"
              onClick={() => {
                setMobileOpen((v) => !v);
                setAccountOpen(false);
                setNotifOpen(false);
              }}
              aria-expanded={mobileOpen}
              aria-controls="menu-user"
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            >
              {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
            <Brand href={ROUTES.dashboard} />
          </div>

          <nav className="d-none d-lg-flex align-items-center gap-1" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cx("pal-nav-link", isActive(item.match) && "pal-nav-link--active")}
                aria-current={isActive(item.match) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="d-flex align-items-center gap-2">
            {/* Notifikasi */}
            <div className="pal-navbar-menu-anchor position-relative" ref={notifRef}>
              <button
                type="button"
                className="pal-icon-button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setAccountOpen(false);
                  setMobileOpen(false);
                }}
                aria-expanded={notifOpen}
                aria-haspopup="true"
                aria-label={
                  unreadCount > 0
                    ? `Notifikasi, ${unreadCount} belum dibaca`
                    : "Notifikasi"
                }
              >
                <Bell size={18} aria-hidden="true" />
                {unreadCount > 0 ? <span className="pal-dot" aria-hidden="true" /> : null}
              </button>

              {notifOpen ? (
                <div className="pal-dropdown pal-navbar-dropdown position-absolute end-0 mt-2 pal-animate-pop" style={{ width: 340, maxWidth: "calc(100vw - 2rem)" }}>
                  <div className="d-flex justify-content-between align-items-center px-2 pt-1 pb-2">
                    <span className="fw-bold small">Notifikasi</span>
                    {unreadCount > 0 ? (
                      <span className="pal-badge pal-badge--premium">{unreadCount} baru</span>
                    ) : null}
                  </div>
                  <div className="pal-dropdown-divider" />
                  <div style={{ maxHeight: 320, overflowY: "auto" }}>
                    {notifications.length === 0 ? (
                      <p className="small text-muted-pal text-center px-3 py-4 mb-0">
                        Belum ada notifikasi.
                      </p>
                    ) : (
                      notifications.map((item) => (
                        <div
                          key={item.id}
                          className="pal-dropdown-item align-items-start"
                          style={{ whiteSpace: "normal" }}
                        >
                          <span
                            className="pal-icon-badge mt-1"
                            style={{ width: 30, height: 30, borderRadius: 9 }}
                            aria-hidden="true"
                          >
                            {item.type === "ACHIEVEMENT" ? (
                              <Crown size={14} />
                            ) : item.isRead ? (
                              <Check size={14} />
                            ) : (
                              <Bell size={14} />
                            )}
                          </span>
                          <span className="flex-grow-1">
                            <span className="d-block fw-semibold" style={{ fontSize: "0.875rem" }}>
                              {item.title}
                            </span>
                            {item.message ? (
                              <span
                                className="d-block text-muted-pal"
                                style={{ fontSize: "0.8125rem", lineHeight: 1.5 }}
                              >
                                {item.message}
                              </span>
                            ) : null}
                            <span className="d-block text-muted-pal mt-1" style={{ fontSize: "0.75rem" }}>
                              {formatRelativeDay(item.createdAt)}
                            </span>
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Akun */}
            <div className="pal-navbar-menu-anchor position-relative" ref={accountRef}>
              <button
                type="button"
                className="pal-user-chip"
                onClick={() => {
                  setAccountOpen((v) => !v);
                  setNotifOpen(false);
                  setMobileOpen(false);
                }}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                aria-label="Menu akun"
              >
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt="" className="pal-avatar" referrerPolicy="no-referrer" />
                ) : (
                  <span className="pal-avatar" aria-hidden="true">
                    {getInitials(fullName)}
                  </span>
                )}
                <span className="d-none d-md-inline">{getFirstName(fullName)}</span>
                {isPremium ? <Crown size={14} className="text-primary-pal" aria-label="Premium aktif" /> : null}
                <ChevronDown size={14} aria-hidden="true" />
              </button>

              {accountOpen ? (
                <div
                  className="pal-dropdown pal-navbar-dropdown position-absolute end-0 mt-2 pal-animate-pop"
                  role="menu"
                >
                  <div className="d-flex align-items-center gap-3 px-2 py-2">
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarUrl}
                        alt=""
                        className="pal-avatar"
                        style={{ width: 40, height: 40 }}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="pal-avatar" style={{ width: 40, height: 40 }} aria-hidden="true">
                        {getInitials(fullName)}
                      </span>
                    )}
                    <div className="overflow-hidden">
                      <div className="fw-bold text-truncate" style={{ fontSize: "0.9375rem" }}>
                        {fullName ?? "Pelajar Palisademy"}
                      </div>
                      <div className="text-muted-pal text-truncate" style={{ fontSize: "0.8125rem" }}>
                        {email ?? "-"}
                      </div>
                    </div>
                  </div>

                  {isPremium ? (
                    <div className="px-2 pb-2">
                      <span className="pal-status-pill pal-status-pill--premium w-100 justify-content-center">
                        <Crown size={14} aria-hidden="true" />
                        Premium Aktif
                      </span>
                    </div>
                  ) : (
                    <div className="px-2 pb-2">
                      <Link href={ROUTES.premium} className="btn btn-pal-soft btn-sm w-100">
                        <Crown size={14} aria-hidden="true" />
                        Upgrade Premium
                      </Link>
                    </div>
                  )}

                  <div className="pal-dropdown-divider" />

                  <Link href={ROUTES.profile} className="pal-dropdown-item" role="menuitem">
                    <UserIcon size={16} aria-hidden="true" />
                    Profil
                  </Link>
                  <Link href={ROUTES.settings} className="pal-dropdown-item" role="menuitem">
                    <Settings size={16} aria-hidden="true" />
                    Pengaturan
                  </Link>
                  <Link href={ROUTES.history} className="pal-dropdown-item" role="menuitem">
                    <History size={16} aria-hidden="true" />
                    Riwayat Latihan
                  </Link>

                  <div className="pal-dropdown-divider" />

                  <button
                    type="button"
                    className="pal-dropdown-item pal-dropdown-item--danger"
                    role="menuitem"
                    onClick={handleSignOut}
                    disabled={signingOut}
                  >
                    <LogOut size={16} aria-hidden="true" />
                    {signingOut ? "Keluar..." : "Keluar"}
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {/* Menu mobile */}
          <div
            id="menu-user"
            className={cx("pal-nav-collapse d-lg-none", mobileOpen && "pal-nav-collapse--open")}
          >
            <nav className="d-grid gap-1" aria-label="Navigasi mobile">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cx(
                    "pal-nav-link d-flex align-items-center gap-2",
                    isActive(item.match) && "pal-nav-link--active",
                  )}
                >
                  <item.icon size={16} aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="pal-dropdown-divider" />
            <nav className="d-grid gap-1" aria-label="Akun mobile">
              <Link href={ROUTES.profile} className="pal-nav-link d-flex align-items-center gap-2">
                <UserIcon size={16} aria-hidden="true" />
                Profil
              </Link>
              <Link href={ROUTES.history} className="pal-nav-link d-flex align-items-center gap-2">
                <History size={16} aria-hidden="true" />
                Riwayat Latihan
              </Link>
              <Link href={ROUTES.settings} className="pal-nav-link d-flex align-items-center gap-2">
                <Settings size={16} aria-hidden="true" />
                Pengaturan
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}

  BookMarked,
  Brain,
  Check,
  ChevronDown,
  Crown,
  History,
  LayoutGrid,
  LogOut,
  Menu,
  Settings,
  User as UserIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Brand } from "@/components/layout/brand";
import { ROUTES } from "@/lib/constants";
import { cx, formatRelativeDay, getFirstName, getInitials } from "@/lib/utils";
import type { NotificationItem } from "@/services/stats-service";

/**
 * Navbar user (Bagian 5): sticky, putih, subtle border-bottom, blur saat scroll.
 * Menu: Beranda, TPS, Tes Literasi, Modul Latihan.
 * Kanan: ikon notifikasi, avatar Google, nama user, dropdown akun.
 */

interface UserNavbarProps {
  fullName: string | null;
  email: string | null;
  avatarUrl: string | null;
  isPremium: boolean;
  notifications: NotificationItem[];
  currentPath: string;
}

const NAV_ITEMS = [
  { label: "Beranda", href: ROUTES.dashboard, icon: LayoutGrid, match: ROUTES.dashboard },
  { label: "TPS", href: ROUTES.tps, icon: Brain, match: ROUTES.tps },
  { label: "Tes Literasi", href: ROUTES.literasi, icon: BookMarked, match: ROUTES.literasi },
  { label: "Modul Latihan", href: ROUTES.modul, icon: Crown, match: ROUTES.modul },
];

export function UserNavbar({
  fullName,
  email,
  avatarUrl,
  isPremium,
  notifications,
  currentPath,
}: UserNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const accountRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
    setNotifOpen(false);
  }, [pathname]);

  // Tutup dropdown saat klik di luar (keyboard/mouse)
  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAccountOpen(false);
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } finally {
      router.push(ROUTES.home);
      router.refresh();
    }
  }

  const isActive = (match: string) =>
    currentPath === match || currentPath.startsWith(`${match}/`);

  return (
    <header className={cx("pal-navbar", scrolled && "pal-navbar--scrolled")}>
      <div className="pal-container">
        <div className="pal-navbar-inner position-relative">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="pal-nav-toggle d-lg-none"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="menu-user"
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            >
              {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
            <Brand href={ROUTES.dashboard} />
          </div>

          <nav className="d-none d-lg-flex align-items-center gap-1" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cx("pal-nav-link", isActive(item.match) && "pal-nav-link--active")}
                aria-current={isActive(item.match) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="d-flex align-items-center gap-2">
            {/* Notifikasi */}
            <div className="position-relative" ref={notifRef}>
              <button
                type="button"
                className="pal-icon-button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-expanded={notifOpen}
                aria-haspopup="true"
                aria-label={
                  unreadCount > 0
                    ? `Notifikasi, ${unreadCount} belum dibaca`
                    : "Notifikasi"
                }
              >
                <Bell size={18} aria-hidden="true" />
                {unreadCount > 0 ? <span className="pal-dot" aria-hidden="true" /> : null}
              </button>

              {notifOpen ? (
                <div className="pal-dropdown position-absolute end-0 mt-2 pal-animate-pop" style={{ width: 340, maxWidth: "calc(100vw - 2rem)" }}>
                  <div className="d-flex justify-content-between align-items-center px-2 pt-1 pb-2">
                    <span className="fw-bold small">Notifikasi</span>
                    {unreadCount > 0 ? (
                      <span className="pal-badge pal-badge--premium">{unreadCount} baru</span>
                    ) : null}
                  </div>
                  <div className="pal-dropdown-divider" />
                  <div style={{ maxHeight: 320, overflowY: "auto" }}>
                    {notifications.length === 0 ? (
                      <p className="small text-muted-pal text-center px-3 py-4 mb-0">
                        Belum ada notifikasi.
                      </p>
                    ) : (
                      notifications.map((item) => (
                        <div
                          key={item.id}
                          className="pal-dropdown-item align-items-start"
                          style={{ whiteSpace: "normal" }}
                        >
                          <span
                            className="pal-icon-badge mt-1"
                            style={{ width: 30, height: 30, borderRadius: 9 }}
                            aria-hidden="true"
                          >
                            {item.type === "ACHIEVEMENT" ? (
                              <Crown size={14} />
                            ) : item.isRead ? (
                              <Check size={14} />
                            ) : (
                              <Bell size={14} />
                            )}
                          </span>
                          <span className="flex-grow-1">
                            <span className="d-block fw-semibold" style={{ fontSize: "0.875rem" }}>
                              {item.title}
                            </span>
                            {item.message ? (
                              <span
                                className="d-block text-muted-pal"
                                style={{ fontSize: "0.8125rem", lineHeight: 1.5 }}
                              >
                                {item.message}
                              </span>
                            ) : null}
                            <span className="d-block text-muted-pal mt-1" style={{ fontSize: "0.75rem" }}>
                              {formatRelativeDay(item.createdAt)}
                            </span>
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Akun */}
            <div className="position-relative" ref={accountRef}>
              <button
                type="button"
                className="pal-user-chip"
                onClick={() => setAccountOpen((v) => !v)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                aria-label="Menu akun"
              >
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt="" className="pal-avatar" referrerPolicy="no-referrer" />
                ) : (
                  <span className="pal-avatar" aria-hidden="true">
                    {getInitials(fullName)}
                  </span>
                )}
                <span className="d-none d-md-inline">{getFirstName(fullName)}</span>
                {isPremium ? <Crown size={14} className="text-primary-pal" aria-label="Premium aktif" /> : null}
                <ChevronDown size={14} aria-hidden="true" />
              </button>

              {accountOpen ? (
                <div
                  className="pal-dropdown position-absolute end-0 mt-2 pal-animate-pop"
                  role="menu"
                >
                  <div className="d-flex align-items-center gap-3 px-2 py-2">
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarUrl}
                        alt=""
                        className="pal-avatar"
                        style={{ width: 40, height: 40 }}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="pal-avatar" style={{ width: 40, height: 40 }} aria-hidden="true">
                        {getInitials(fullName)}
                      </span>
                    )}
                    <div className="overflow-hidden">
                      <div className="fw-bold text-truncate" style={{ fontSize: "0.9375rem" }}>
                        {fullName ?? "Pelajar Palisademy"}
                      </div>
                      <div className="text-muted-pal text-truncate" style={{ fontSize: "0.8125rem" }}>
                        {email ?? "-"}
                      </div>
                    </div>
                  </div>

                  {isPremium ? (
                    <div className="px-2 pb-2">
                      <span className="pal-status-pill pal-status-pill--premium w-100 justify-content-center">
                        <Crown size={14} aria-hidden="true" />
                        Premium Aktif
                      </span>
                    </div>
                  ) : (
                    <div className="px-2 pb-2">
                      <Link href={ROUTES.premium} className="btn btn-pal-soft btn-sm w-100">
                        <Crown size={14} aria-hidden="true" />
                        Upgrade Premium
                      </Link>
                    </div>
                  )}

                  <div className="pal-dropdown-divider" />

                  <Link href={ROUTES.profile} className="pal-dropdown-item" role="menuitem">
                    <UserIcon size={16} aria-hidden="true" />
                    Profil
                  </Link>
                  <Link href={ROUTES.settings} className="pal-dropdown-item" role="menuitem">
                    <Settings size={16} aria-hidden="true" />
                    Pengaturan
                  </Link>
                  <Link href={ROUTES.history} className="pal-dropdown-item" role="menuitem">
                    <History size={16} aria-hidden="true" />
                    Riwayat Latihan
                  </Link>

                  <div className="pal-dropdown-divider" />

                  <button
                    type="button"
                    className="pal-dropdown-item pal-dropdown-item--danger"
                    role="menuitem"
                    onClick={handleSignOut}
                    disabled={signingOut}
                  >
                    <LogOut size={16} aria-hidden="true" />
                    {signingOut ? "Keluar..." : "Keluar"}
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {/* Menu mobile */}
          <div
            id="menu-user"
            className={cx("pal-nav-collapse d-lg-none", mobileOpen && "pal-nav-collapse--open")}
          >
            <nav className="d-grid gap-1" aria-label="Navigasi mobile">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cx(
                    "pal-nav-link d-flex align-items-center gap-2",
                    isActive(item.match) && "pal-nav-link--active",
                  )}
                >
                  <item.icon size={16} aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="pal-dropdown-divider" />
            <nav className="d-grid gap-1" aria-label="Akun mobile">
              <Link href={ROUTES.profile} className="pal-nav-link d-flex align-items-center gap-2">
                <UserIcon size={16} aria-hidden="true" />
                Profil
              </Link>
              <Link href={ROUTES.history} className="pal-nav-link d-flex align-items-center gap-2">
                <History size={16} aria-hidden="true" />
                Riwayat Latihan
              </Link>
              <Link href={ROUTES.settings} className="pal-nav-link d-flex align-items-center gap-2">
                <Settings size={16} aria-hidden="true" />
                Pengaturan
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}

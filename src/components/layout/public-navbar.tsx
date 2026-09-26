"use client";

import { LogIn, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Brand } from "@/components/layout/brand";
import { ROUTES } from "@/lib/constants";
import { cx } from "@/lib/utils";

/**
 * Navbar publik (Bagian 5): sticky, logo, menu Beranda/Fitur/Tentang/Cara Belajar,
 * dan tombol "Masuk dengan Google". Di mobile berubah menjadi hamburger
 * (☰ Palisademy) sesuai Bagian 3.
 */

const NAV_ITEMS = [
  { label: "Beranda", href: "/#beranda" },
  { label: "Fitur", href: "/#fitur" },
  { label: "Tentang", href: "/#tentang" },
  { label: "Cara Belajar", href: "/#cara-belajar" },
];

export function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Tutup menu mobile saat pindah halaman
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className={cx("pal-navbar", scrolled && "pal-navbar--scrolled")}>
      <div className="pal-container">
        <div className="pal-navbar-inner position-relative">
          <Brand />

          <nav className="d-none d-lg-flex align-items-center gap-1" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href} className="pal-nav-link">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="d-flex align-items-center gap-2">
            <Link href={ROUTES.login} className="btn btn-pal d-none d-sm-inline-flex">
              <LogIn size={16} aria-hidden="true" />
              Masuk dengan Google
            </Link>

            <button
              type="button"
              className="pal-nav-toggle d-lg-none"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="menu-publik"
              aria-label={open ? "Tutup menu" : "Buka menu"}
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>

          <div
            id="menu-publik"
            className={cx("pal-nav-collapse d-lg-none", open && "pal-nav-collapse--open")}
          >
            <nav className="d-grid gap-1" aria-label="Navigasi mobile">
              {NAV_ITEMS.map((item) => (
                <Link key={item.href} href={item.href} className="pal-nav-link">
                  {item.label}
                </Link>
              ))}
            </nav>
            <Link href={ROUTES.login} className="btn btn-pal w-100 mt-3 d-sm-none">
              <LogIn size={16} aria-hidden="true" />
              Masuk dengan Google
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

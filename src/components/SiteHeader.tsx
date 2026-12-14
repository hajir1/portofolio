"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { usePreferences } from "./PreferencesProvider";

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme, toggleLang, t } = usePreferences();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className="site-header">
      <div className="container-wide header-inner">
        <Link href="/" className="site-brand">
          Usam Muhazir
        </Link>

        <button
          type="button"
          className={`header-menu-toggle ${menuOpen ? "is-open" : ""}`}
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={menuOpen}
          aria-controls="header-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="menu-toggle-icon" aria-hidden="true">
            <span />
          </span>
        </button>

        <div
          id="header-menu"
          className={`header-menu ${menuOpen ? "is-open" : ""}`}
        >
          <nav aria-label="Main navigation" className="header-nav">
            <Link
              href="/"
              style={{ color: "#000" }}
              className={`nav-link ${pathname === "/" ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {t.navHome}
            </Link>
            <Link
              style={{ color: "#000" }}
              href="/blog"
              className={`nav-link ${pathname === "/blog" ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {t.navBlog}
            </Link>
            <Link
              style={{ color: "#000" }}
              href="/works"
              className={`nav-link ${pathname === "/works" ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {t.navWorks}
            </Link>
            <Link
              style={{ color: "#000" }}
              href="/certificates"
              className={`nav-link ${
                pathname === "/certificates" ? "active" : ""
              }`}
              onClick={() => setMenuOpen(false)}
            >
              {t.navCertificates}
            </Link>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="btn-icon"
              onClick={toggleLang}
              aria-label="Switch language"
            >
              {t.langToggleLabel}
            </button>
            <button
              type="button"
              className="btn-icon"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
            >
              {theme === "light" ? t.themeDark : t.themeLight}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

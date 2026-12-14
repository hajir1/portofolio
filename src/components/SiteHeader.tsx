"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePreferences } from "./PreferencesProvider";

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme, toggleLang, t } = usePreferences();

  return (
    <header className="site-header">
      <div className="container-wide header-inner">
        <Link href="/" className="site-brand">
          Usam Muhazir
        </Link>

        <nav aria-label="Main navigation" className="header-nav">
          <Link
            href="/"
            style={{ color: "#000" }}
            className={`nav-link ${pathname === "/" ? "active" : ""}`}
          >
            {t.navHome}
          </Link>
          <Link
            style={{ color: "#000" }}
            href="/blog"
            className={`nav-link ${pathname === "/blog" ? "active" : ""}`}
          >
            {t.navBlog}
          </Link>
          <Link
            style={{ color: "#000" }}
            href="/works"
            className={`nav-link ${pathname === "/works" ? "active" : ""}`}
          >
            {t.navWorks}
          </Link>
          <Link
            style={{ color: "#000" }}
            href="/certificates"
            className={`nav-link ${pathname === "/certificates" ? "active" : ""}`}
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
    </header>
  );
}

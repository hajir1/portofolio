"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Category } from "@/db/schema";
import { usePreferences } from "./PreferencesProvider";

interface SiteHeaderProps {
  categories: Category[];
}

export function SiteHeader({ categories }: SiteHeaderProps) {
  const pathname = usePathname();
  const { theme, toggleTheme, lang, toggleLang, t } = usePreferences();

  return (
    <header className="site-header">
      <div className="container-wide header-inner">
        <Link href="/" className="site-brand">
          Usam Muhazir
        </Link>

        <nav aria-label="Main navigation" className="header-nav">
          <Link href="/" className={`nav-link ${pathname === "/" ? "active" : ""}`}>
            {t.navHome}
          </Link>
          <Link
            href="/blog"
            className={`nav-link ${pathname === "/blog" ? "active" : ""}`}
          >
            {t.navBlog}
          </Link>
          {/* Menu kategori blog dinamis dari database Neon */}
          {categories.map((cat) => {
            const href = `/blog/category/${cat.slug}`;
            const label = lang === "en" && cat.nameEn ? cat.nameEn : cat.name;
            return (
              <Link
                key={cat.id}
                href={href}
                className={`nav-link ${pathname === href ? "active" : ""}`}
              >
                {label}
              </Link>
            );
          })}
          <Link
            href="/works"
            className={`nav-link ${pathname === "/works" ? "active" : ""}`}
          >
            {t.navWorks}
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

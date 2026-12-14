"use client";

import Link from "next/link";
import { usePreferences } from "./PreferencesProvider";

export function SiteFooter() {
  const { t } = usePreferences();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div style={{ color:"#000" }} className="container-wide footer-inner">
        <span>
          © {year} Usam Muhazir · {t.footerNote}
        </span>
        <div className="header-actions">
          <a href="https://github.com/hajir1" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href="mailto:usammuhajir047@gmail.com">Email</a>
          {/* <Link href="/admin">{t.navAdmin}</Link> */}
        </div>
      </div>
    </footer>
  );
}

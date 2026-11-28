"use client";

import { useEffect, useState } from "react";
import { usePreferences } from "./PreferencesProvider";

interface ViewCounterProps {
  slug: string;
  initialViews: number;
  track?: boolean;
}

export function ViewCounter({
  slug,
  initialViews,
  track = true,
}: ViewCounterProps) {
  const [views, setViews] = useState(initialViews);
  const { t } = usePreferences();

  useEffect(() => {
    if (!track) return;
    if (typeof navigator !== "undefined" && navigator.webdriver) return;

    const storageKey = `pv_${slug}`;
    const alreadyViewed = sessionStorage.getItem(storageKey);

    if (alreadyViewed) {
      return;
    }

    let cancelled = false;

    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.views === "number") {
          setViews(data.views);
          sessionStorage.setItem(storageKey, "1");
        }
      })
      .catch(() => {
        // Jangan ganggu pengalaman membaca jika network gagal
      });

    return () => {
      cancelled = true;
    };
  }, [slug, track]);

  return (
    <span>
      {views.toLocaleString()} {t.viewsLabel}
    </span>
  );
}

"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DICTIONARY, type Dict, type Lang } from "@/lib/i18n";

export type Theme = "light" | "dark";

interface PreferencesContextValue {
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  toggleLang: () => void;
  t: Dict;
}

const PreferencesContext = createContext<PreferencesContextValue>({
  theme: "light",
  toggleTheme: () => {},
  lang: "id",
  toggleLang: () => {},
  t: DICTIONARY.id,
});

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [lang, setLang] = useState<Lang>("id");

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    }

    const savedLang = localStorage.getItem("lang");
    if (savedLang === "en" || savedLang === "id") {
      setLang(savedLang);
      document.documentElement.lang = savedLang;
    }
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.setAttribute("data-theme", next);
  };

  const toggleLang = () => {
    const next: Lang = lang === "id" ? "en" : "id";
    setLang(next);
    localStorage.setItem("lang", next);
    document.documentElement.lang = next;
  };

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        toggleTheme,
        lang,
        toggleLang,
        t: DICTIONARY[lang],
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}

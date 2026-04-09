"use client";

import { useEffect, useState } from "react";
import Calendar from "@/components/Calendar/Calendar";

type ThemePreference = "system" | "light" | "dark";

const THEME_STORAGE_KEY = "calensync-theme-preference";

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function Home() {
  const [themePreference, setThemePreference] = useState<ThemePreference>(() => {
    if (typeof window === "undefined") return "system";

    try {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === "light" || stored === "dark" || stored === "system") {
        return stored;
      }
    } catch {}

    return "system";
  });
  const [systemTheme, setSystemTheme] = useState<"light" | "dark">(() => getSystemTheme());

  const resolvedTheme = themePreference === "system" ? systemTheme : themePreference;

  const applyThemePreference = (nextPreference: ThemePreference) => {
    setThemePreference(nextPreference);

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextPreference);
    } catch {}
  };

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.dataset.themePreference = themePreference;
  }, [resolvedTheme, themePreference]);

  useEffect(() => {
    if (themePreference !== "system") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      setSystemTheme(mediaQuery.matches ? "dark" : "light");
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [themePreference]);

  return (
    <main className="min-h-screen w-full flex flex-col gap-4 sm:gap-5">
      <header className="w-full px-3 pt-3 sm:px-5 sm:pt-4 md:px-8 md:pt-6">
        <nav className="glass-panel mx-auto w-full max-w-6xl rounded-2xl px-4 py-4 sm:px-6 sm:py-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-[44rem]">
            <h1 className="theme-text text-lg sm:text-xl md:text-2xl font-black tracking-tight leading-none">
              CalenSync Planner
            </h1>
            <p className="theme-muted text-xs sm:text-sm mt-1 font-medium tracking-wide">
              Plan your timeline with smart date ranges, holiday cues, and focused monthly notes.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2">
            <div className="inline-flex items-center rounded-full border theme-border theme-surface p-1 shadow-inner">
              {([
                { value: "system", label: "Auto", icon: "◌" },
                { value: "light", label: "Light", icon: "☀" },
                { value: "dark", label: "Dark", icon: "☾" },
              ] as const).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => applyThemePreference(option.value)}
                  className={[
                    "inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition-all duration-200",
                    themePreference === option.value
                      ? "theme-chip shadow-sm"
                      : "theme-muted hover:text-[color:var(--theme-text)] hover:bg-[rgba(255,255,255,0.08)]",
                  ].join(" ")}
                  aria-pressed={themePreference === option.value}
                >
                  <span className="text-[11px]">{option.icon}</span>
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
            <p className="theme-muted text-[11px] text-right">Theme follows system by default.</p>
          </div>
        </nav>
      </header>

      <section className="flex-1 min-h-0 px-3 pb-4 sm:px-5 sm:pb-5 md:px-8 md:pb-8 pt-1 sm:pt-2">
        <Calendar />
      </section>
    </main>
  );
}

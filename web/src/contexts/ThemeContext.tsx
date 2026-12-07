"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Palette = "ocean" | "berry" | "mint";
export const PALETTES: [Palette, string, string, string][] = [
  ["ocean", "Ocean", "#1f7fe0", "#e4f47f"],
  ["berry", "Berry", "#6a4fe0", "#ff8ab8"],
  ["mint", "Mint", "#0f9d8a", "#ffd84d"],
];

interface ThemeCtx { dark: boolean; pal: Palette; toggleTheme: () => void; setPal: (p: Palette) => void }
const Ctx = createContext<ThemeCtx | null>(null);

/** Runs before hydration so the saved theme/palette paint on first frame (no flash). */
export const themeBootScript = `try{var d=document.documentElement,t=localStorage.getItem('l24theme'),p=localStorage.getItem('l24pal');if(t)d.dataset.theme=t;d.dataset.pal=p||'ocean'}catch(e){}`;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [pal, setPalS] = useState<Palette>("ocean");

  useEffect(() => {
    const d = document.documentElement;
    const t = d.dataset.theme;
    setDark(t ? t === "dark" : matchMedia("(prefers-color-scheme:dark)").matches);
    setPalS((d.dataset.pal as Palette) || "ocean");
  }, []);

  const toggleTheme = useCallback(() => {
    setDark(prev => {
      const next = !prev;
      document.documentElement.dataset.theme = next ? "dark" : "light";
      try { localStorage.setItem("l24theme", next ? "dark" : "light"); } catch {}
      return next;
    });
  }, []);

  const setPal = useCallback((p: Palette) => {
    document.documentElement.dataset.pal = p;
    try { localStorage.setItem("l24pal", p); } catch {}
    setPalS(p);
  }, []);

  return <Ctx.Provider value={{ dark, pal, toggleTheme, setPal }}>{children}</Ctx.Provider>;
}

export function useTheme() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTheme outside ThemeProvider");
  return c;
}

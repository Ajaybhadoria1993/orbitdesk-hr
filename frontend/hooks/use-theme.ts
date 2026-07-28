"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    const stored = window.localStorage.getItem("orbitdesk-theme") as Theme | null;
    const preferred = window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
    const nextTheme = stored ?? preferred;
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    setThemeState(nextTheme);
  }, []);

  function setTheme(nextTheme: Theme) {
    window.localStorage.setItem("orbitdesk-theme", nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    setThemeState(nextTheme);
  }

  return { theme, setTheme };
}

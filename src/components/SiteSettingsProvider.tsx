"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getFontScaleValue,
  getRadiusValue,
  type SiteSettings,
} from "@/lib/types";

interface SiteSettingsContextValue {
  settings: SiteSettings;
  applySettings: (next: SiteSettings) => void;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue | null>(null);

function applyCssVars(s: SiteSettings) {
  const root = document.documentElement;
  root.setAttribute("data-layout", s.layoutMode ?? "glass-showcase");
  root.setAttribute("data-style", s.siteStyle ?? "porcelain");
  root.style.setProperty("--accent-light", s.accentLight);
  root.style.setProperty("--accent-dark", s.accentDark);
  root.style.setProperty("--secondary-light", s.secondaryLight);
  root.style.setProperty("--secondary-dark", s.secondaryDark);
  root.style.setProperty("--card-radius", getRadiusValue(s.radiusPreset));
  root.style.setProperty("--base-font-size", getFontScaleValue(s.fontScale));
}

export function SiteSettingsProvider({
  initialSettings,
  children,
}: {
  initialSettings: SiteSettings;
  children: ReactNode;
}) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);

  useEffect(() => {
    applyCssVars(settings);
  }, [settings]);

  const applySettings = useCallback((next: SiteSettings) => {
    setSettings(next);
    applyCssVars(next);
  }, []);

  return (
    <SiteSettingsContext.Provider value={{ settings, applySettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error("useSiteSettings must be used inside SiteSettingsProvider");
  }
  return ctx;
}

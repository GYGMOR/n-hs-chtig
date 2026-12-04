"use client";

import { createContext, useContext } from "react";
import { SETTING_DEFAULTS, type SiteSettings } from "@/lib/settings-defaults";

// Öffentliche Shop-Einstellungen (Adresse, Kontakt, Versand …) für Client-Komponenten.
// Die Rechtstexte werden nicht mitgeschickt, um die Seite schlank zu halten.
export type PublicSettings = Omit<SiteSettings, "agbHtml" | "datenschutzHtml">;

const SettingsContext = createContext<PublicSettings>(SETTING_DEFAULTS);

export function SiteSettingsProvider({ settings, children }: { settings: PublicSettings; children: React.ReactNode }) {
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useSiteSettings(): PublicSettings {
  return useContext(SettingsContext);
}

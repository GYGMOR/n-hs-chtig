import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { SETTING_DEFAULTS, SETTING_KEYS, type SiteSettings } from "@/lib/settings-defaults";

export * from "@/lib/settings-defaults";

/**
 * Lädt alle Shop-Einstellungen aus der Datenbank und ergänzt fehlende Werte
 * mit den Standardwerten. Pro Request wird die Datenbank nur einmal abgefragt.
 */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  const settings: SiteSettings = { ...SETTING_DEFAULTS };
  try {
    const rows = await prisma.siteSetting.findMany();
    for (const row of rows) {
      if ((SETTING_KEYS as string[]).includes(row.key)) {
        (settings as Record<string, string>)[row.key] = row.value;
      }
    }
  } catch (err) {
    console.error("Einstellungen konnten nicht geladen werden – verwende Standardwerte:", err);
  }
  return settings;
});

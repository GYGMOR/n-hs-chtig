import type { Metadata } from "next";
import LegalPage, { legalProseClass } from "@/components/LegalPage";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Datenschutz" };

export default async function DatenschutzPage() {
  const s = await getSettings();
  return (
    <LegalPage title="Datenschutzerklärung">
      {/* Text ist im Admin unter Einstellungen → Rechtstexte bearbeitbar */}
      <div className={legalProseClass} dangerouslySetInnerHTML={{ __html: s.datenschutzHtml }} />
    </LegalPage>
  );
}

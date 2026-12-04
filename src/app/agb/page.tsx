import type { Metadata } from "next";
import LegalPage, { legalProseClass } from "@/components/LegalPage";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "AGB" };

export default async function AGBPage() {
  const s = await getSettings();
  return (
    <LegalPage title="Allgemeine Geschäftsbedingungen">
      {/* Text ist im Admin unter Einstellungen → Rechtstexte bearbeitbar */}
      <div className={legalProseClass} dangerouslySetInnerHTML={{ __html: s.agbHtml }} />
    </LegalPage>
  );
}

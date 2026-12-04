import type { Metadata } from "next";
import { Mail, Phone } from "lucide-react";
import LegalPage from "@/components/LegalPage";
import { addressLines, getSettings, phoneHref } from "@/lib/settings";

export const metadata: Metadata = { title: "Impressum" };

export default async function ImpressumPage() {
  const s = await getSettings();
  const address = addressLines(s);

  return (
    <LegalPage title="Impressum">
      <div className="space-y-10">
        <section>
          <h2 className="text-xl font-bold mb-4 text-foreground">Betreiberin der Website</h2>
          <p className="text-foreground/70 leading-relaxed">
            {s.companyName}
            {s.ownerName && (
              <>
                <br />
                Inhaberin: {s.ownerName}
              </>
            )}
            {address.map((line) => (
              <span key={line}>
                <br />
                {line}
              </span>
            ))}
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-4 text-foreground">Kontakt</h2>
          <div className="space-y-3">
            {s.contactEmail && (
              <div className="flex items-center gap-3 text-foreground/70">
                <Mail className="w-5 h-5 text-accent-rose shrink-0" />
                <a href={`mailto:${s.contactEmail}`} className="hover:text-accent-rose transition-colors break-all">
                  {s.contactEmail}
                </a>
              </div>
            )}
            {s.phone && (
              <div className="flex items-center gap-3 text-foreground/70">
                <Phone className="w-5 h-5 text-accent-rose shrink-0" />
                <a href={phoneHref(s.phone)} className="hover:text-accent-rose transition-colors">
                  {s.phone}
                </a>
              </div>
            )}
          </div>
        </section>

        {(s.uid || s.commercialRegister || s.vatNumber) && (
          <section>
            <h2 className="text-xl font-bold mb-4 text-foreground">Unternehmensangaben</h2>
            <p className="text-foreground/70 leading-relaxed">
              {s.uid && (
                <>
                  UID: {s.uid}
                  <br />
                </>
              )}
              {s.commercialRegister && (
                <>
                  Handelsregister: {s.commercialRegister}
                  <br />
                </>
              )}
              {s.vatNumber && <>MWST-Nummer: {s.vatNumber}</>}
            </p>
          </section>
        )}

        <section>
          <h2 className="text-xl font-bold mb-4 text-foreground">Haftungsausschluss</h2>
          <p className="text-foreground/70 leading-relaxed">
            Wir übernehmen keinerlei Gewähr hinsichtlich der inhaltlichen Richtigkeit, Genauigkeit, Aktualität, Zuverlässigkeit und Vollständigkeit der Informationen. Haftungsansprüche wegen Schäden materieller oder immaterieller Art, welche aus dem Zugriff oder der Nutzung bzw. Nichtnutzung der veröffentlichten Informationen, durch Missbrauch der Verbindung oder durch technische Störungen entstanden sind, werden ausgeschlossen.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-4 text-foreground">Urheberrechte</h2>
          <p className="text-foreground/70 leading-relaxed">
            Die Urheber- und alle anderen Rechte an Inhalten, Bildern und Fotos auf dieser Website gehören ausschliesslich {s.companyName} oder den speziell genannten Rechteinhabern.
          </p>
        </section>
      </div>
    </LegalPage>
  );
}

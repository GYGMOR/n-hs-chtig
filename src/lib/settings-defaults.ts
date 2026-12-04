// Standardwerte für alle im Admin unter "Einstellungen" änderbaren Felder.
// Diese Datei enthält keine Datenbank-Logik und darf auch in Client-Komponenten
// importiert werden.

export const DEFAULT_AGB_HTML = `<h2>1. Geltungsbereich</h2>
<p>Für alle Bestellungen über unseren Online-Shop gelten die nachfolgenden Allgemeinen Geschäftsbedingungen (AGB) in ihrer zum Zeitpunkt der Bestellung gültigen Fassung.</p>
<h2>2. Vertragspartner</h2>
<p>Der Kaufvertrag kommt zustande mit Made by Nähsüchtig (Kontaktangaben siehe Impressum).</p>
<h2>3. Vertragsabschluss</h2>
<p>Mit dem Klick auf «Weiter zur Zahlung» und dem Abschluss der Zahlung geben Sie eine verbindliche Bestellung ab. Sie erhalten unmittelbar danach eine Bestellbestätigung per E-Mail mit Ihrem Kaufbeleg als PDF.</p>
<h2>4. Preise und Zahlung</h2>
<p>Alle Preise verstehen sich in Schweizer Franken (CHF). Zusätzlich zum Warenwert werden die im Warenkorb ausgewiesenen Versandkosten berechnet. Die Zahlung erfolgt sicher über unseren Zahlungsanbieter Stripe mit den dort angebotenen Zahlungsmitteln.</p>
<h2>5. Lieferung</h2>
<p>Wir liefern in die Schweiz, nach Liechtenstein, Deutschland und Österreich. Die Lieferzeit beträgt, sofern nicht anders angegeben, 2 bis 4 Werktage. Da es sich um Handarbeit handelt, kann es in Einzelfällen zu Abweichungen kommen – wir informieren Sie in diesem Fall umgehend.</p>
<h2>6. Rückgabe und Gewährleistung</h2>
<p>Unsere Produkte sind handgefertigte Unikate. Sollte ein Artikel beschädigt oder mangelhaft bei Ihnen ankommen, melden Sie sich bitte innert 14 Tagen nach Erhalt per E-Mail bei uns. Wir finden gemeinsam eine faire Lösung (Reparatur, Ersatz oder Rückerstattung).</p>
<h2>7. Anwendbares Recht</h2>
<p>Es gilt schweizerisches Recht. Gerichtsstand ist der Sitz von Made by Nähsüchtig.</p>`;

export const DEFAULT_DATENSCHUTZ_HTML = `<h2>1. Verantwortliche Stelle</h2>
<p>Verantwortlich für die Datenbearbeitung auf dieser Website ist Made by Nähsüchtig (Kontaktangaben siehe Impressum). Wir bearbeiten Personendaten gemäss dem Schweizer Datenschutzgesetz (DSG).</p>
<h2>2. Welche Daten wir bearbeiten</h2>
<ul>
<li><strong>Bestellungen:</strong> Name, E-Mail, Telefon (optional) und Lieferadresse – zur Abwicklung und Lieferung Ihrer Bestellung.</li>
<li><strong>Kundenkonto:</strong> Name, E-Mail und ein verschlüsseltes Passwort, wenn Sie ein Konto eröffnen.</li>
<li><strong>Kontaktformular &amp; Newsletter:</strong> Name, E-Mail und Ihre Nachricht bzw. Ihre E-Mail-Adresse für den Newsletter.</li>
</ul>
<h2>3. Zahlungsabwicklung</h2>
<p>Zahlungen werden über Stripe abgewickelt. Ihre Zahlungsdaten (z.&nbsp;B. Kreditkartennummer) werden direkt von Stripe verarbeitet und gelangen nicht auf unsere Server.</p>
<h2>4. Cookies und lokale Speicherung</h2>
<p>Wir verwenden nur technisch notwendige Cookies (z.&nbsp;B. für das Kundenlogin) sowie den lokalen Speicher Ihres Browsers für den Warenkorb. Es werden keine Tracking- oder Werbe-Cookies eingesetzt.</p>
<h2>5. Weitergabe</h2>
<p>Ihre Daten werden nur weitergegeben, soweit dies für die Vertragserfüllung nötig ist (z.&nbsp;B. an den Zahlungsanbieter oder die Post für den Versand).</p>
<h2>6. Ihre Rechte</h2>
<p>Sie können jederzeit Auskunft über Ihre gespeicherten Daten verlangen sowie deren Berichtigung oder Löschung beantragen. Schreiben Sie uns dazu einfach eine E-Mail.</p>`;

export const SETTING_DEFAULTS = {
  // Firma & Kontakt
  brandName: "Nähsüchtig",
  companyName: "Made by Nähsüchtig",
  ownerName: "Jlonka Dubach",
  street: "",
  postalCode: "",
  city: "",
  region: "Aargau",
  country: "Schweiz",
  phone: "",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "jlonkadubach@made-by-nähsüchtig.ch",
  openingHours: "Besuche im Atelier nach Vereinbarung",

  // Rechtliches (Impressum)
  uid: "",
  vatNumber: "",
  commercialRegister: "",

  // Social Media (leer = Symbol wird nicht angezeigt)
  instagramUrl: "",
  facebookUrl: "",

  // Shop & Versand
  shippingCost: "15",
  freeShippingFrom: "",
  deliveryTime: "2–4 Werktage",

  // Texte Startseite
  heroBadge: "Atelier im Aargau • Handgefertigt",
  heroSubtitle:
    "Wir erschaffen zeitlose Unikate mit Seele. Jedes Stück erzählt eine Geschichte von Leidenschaft, Tradition und Schweizer Präzision.",
  brandStoryText:
    "In unserem Atelier im Aargau verbinden wir die Stille der Konzentration mit der Präzision der Handarbeit. Wir glauben nicht an Trends, sondern an bleibende Werte.",

  // Rechtstexte
  agbHtml: DEFAULT_AGB_HTML,
  datenschutzHtml: DEFAULT_DATENSCHUTZ_HTML,
};

export type SiteSettings = typeof SETTING_DEFAULTS;
export type SettingKey = keyof SiteSettings;

export const SETTING_KEYS = Object.keys(SETTING_DEFAULTS) as SettingKey[];

/** Adresse als Zeilen – leere Felder werden weggelassen. */
type AddressFields = Pick<SiteSettings, "street" | "postalCode" | "city" | "region" | "country">;

export function addressLines(s: AddressFields): string[] {
  const cityLine = [s.postalCode, s.city].filter(Boolean).join(" ");
  const regionLine = [s.region, s.country].filter(Boolean).join(", ");
  return [s.street, cityLine, regionLine].filter((l) => l && l.trim() !== "");
}

/** Adresse in einer Zeile, z. B. für E-Mail-Fusszeilen. */
export function addressOneLine(s: AddressFields): string {
  return addressLines(s).join(", ");
}

/** Versandkosten für einen Warenwert (berücksichtigt "Gratisversand ab"). */
export function shippingFor(s: Pick<SiteSettings, "shippingCost" | "freeShippingFrom">, subtotal: number): number {
  const cost = Number.parseFloat(s.shippingCost);
  const freeFrom = Number.parseFloat(s.freeShippingFrom);
  if (Number.isFinite(freeFrom) && freeFrom > 0 && subtotal >= freeFrom) return 0;
  return Number.isFinite(cost) && cost > 0 ? cost : 0;
}

/** Telefonnummer als tel:-Link ("+41 79 123 45 67" → "tel:+41791234567"). */
export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

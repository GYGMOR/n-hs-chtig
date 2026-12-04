import type { Metadata } from "next";
import { connection } from "next/server";
import { Inter, Outfit, Fraunces } from "next/font/google";
import "./globals.css";
import ShopShell from "@/components/ShopShell";
import { getSettings } from "@/lib/settings";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  axes: ["SOFT", "WONK"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = `${s.brandName} | Handgefertigte Unikate aus dem ${s.region || "Aargau"}`;
  const description = "Handgefertigte Unikate, die Tradition und zeitlose Eleganz vereinen. Entdecken Sie unser Handwerk.";
  return {
    title: { default: title, template: `%s | ${s.brandName}` },
    description,
    metadataBase: process.env.NEXT_PUBLIC_APP_URL ? new URL(process.env.NEXT_PUBLIC_APP_URL) : undefined,
    openGraph: { title, description, locale: "de_CH", type: "website", siteName: s.brandName },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Alle Seiten zur Laufzeit rendern, damit Änderungen aus dem Admin
  // (Adresse, Texte, Versandkosten …) sofort sichtbar sind.
  await connection();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { agbHtml, datenschutzHtml, ...publicSettings } = await getSettings();

  return (
    <html
      lang="de-CH"
      className={`${inter.variable} ${outfit.variable} ${fraunces.variable} h-full antialiased selection:bg-accent-rose/10`}
    >
      <body className="min-h-full bg-background font-sans text-foreground overflow-x-hidden">
        <ShopShell settings={publicSettings}>{children}</ShopShell>
      </body>
    </html>
  );
}

# Made by Nähsüchtig – Online-Shop

Online-Shop für handgefertigte Unikate aus dem Aargau. Next.js 16 (App Router) · Prisma 7 / PostgreSQL · Stripe Checkout · Tailwind CSS 4.

📖 **Anleitung für das Admin-Center (mit Screenshots): [docs/ANLEITUNG.md](docs/ANLEITUNG.md)**

## Funktionen

**Shop:** Startseite, Kollektion mit Filtern/Suche/Sortierung, Produktseiten, Warenkorb (Preise & Lager werden live abgeglichen), Kasse mit Stripe, Kundenkonto (Bestellungen, Profil, Passwort vergessen), Kontaktformular, Newsletter, Impressum/AGB/Datenschutz.

**Admin-Center (`/admin`):**

| Bereich | Was man tun kann |
|---|---|
| Dashboard | offene Versände, Umsatz, knapper Lagerbestand, fehlende Angaben |
| Produkte | erstellen, bearbeiten, Bilder hochladen & sortieren, ausblenden, auf Startseite zeigen, löschen |
| Bestellungen | Status ändern (Versendet → automatische Versand-E-Mail), Details, CSV-Export für Excel |
| Kategorien | anlegen, umbenennen, löschen |
| Bilder (CMS) | grosse Bilder auf Startseite / Über uns / Handwerk austauschen |
| Einstellungen | Adresse, Telefon, E-Mail, Impressum-Angaben, Versandkosten, Gratisversand, Lieferzeit, Social-Media-Links, Startseiten-Texte, AGB & Datenschutz, Admin-Passwort |

Alles aus den **Einstellungen** wird automatisch im Footer, auf der Kontaktseite, im Impressum, in E-Mails und auf dem PDF-Kaufbeleg verwendet.

## Lokal starten

```bash
npm install
cp .env.example .env          # Werte anpassen (DATABASE_URL usw.)
npx prisma db push            # Tabellen anlegen
npm run db:seed               # Admin-Konto + Demo-Daten (nur bei leerer DB)
npm run dev                   # http://localhost:3000
```

## Deployment

Jeder Push auf `main` baut über GitHub Actions ein Docker-Image (`ghcr.io/gygmor/made-by-naehsuechtig:latest`); Watchtower aktualisiert den Container auf dem Server automatisch. Beim Start führt `start.sh` aus:

1. `prisma db push` – Datenbankschema aktualisieren (nur additive Änderungen)
2. `prisma/seed.ts` – legt fehlende Grunddaten an; **überschreibt oder ergänzt keine bestehenden Produkte**
3. `node server.js`

Hochgeladene Bilder liegen im Docker-Volume `uploads` (`/app/public/uploads`).

## Umgebungsvariablen

Siehe [.env.example](.env.example). Wichtig in Produktion: `DATABASE_URL`, `NEXT_PUBLIC_APP_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `ADMIN_JWT_SECRET`, `CUSTOMER_JWT_SECRET`, `SMTP_*`.

Stripe-Webhook: `https://<domain>/api/webhooks/stripe` mit den Events `checkout.session.completed` und `checkout.session.async_payment_succeeded`.

## Sicherheit

- Preise werden beim Checkout ausschliesslich aus der Datenbank berechnet.
- Alle `/api/admin/*`-Routen prüfen das Admin-Login; das Admin-Center ist zusätzlich über `src/proxy.ts` geschützt.
- Das Admin-Passwort steht nicht im Code (nur als bcrypt-Hash im Seed) und kann im Admin-Center unter *Einstellungen* geändert werden.

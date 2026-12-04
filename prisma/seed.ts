import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

// Dieses Skript läuft bei JEDEM Start des Containers (siehe start.sh).
// Es darf deshalb nie bestehende Daten überschreiben oder gelöschte Daten zurückholen.

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

// ── Admin-Zugang ──────────────────────────────────────────────────────────────
// Das Passwort steht NUR in der Admin-Anleitung (nicht im Code / nicht auf GitHub).
// Hier ist lediglich der bcrypt-Hash gespeichert.
const ADMIN_EMAIL = 'jlonkadubach@xn--made-by-nhschtig-3nb84b.ch' // = jlonkadubach@made-by-nähsüchtig.ch
const ADMIN_PASSWORD_HASH = '$2b$12$tK/7.GAQyzHP9kCnjfjdcOHZ6kqN27mdGKvP36jqCICw6RXfdIxC2'
// Früheres Standard-Passwort – war öffentlich im Code sichtbar und wird automatisch ersetzt.
const LEGACY_DEFAULT_PASSWORD = 'Init1234!!'

async function seedAdmin() {
  const existing = await prisma.adminUser.findUnique({ where: { email: ADMIN_EMAIL } })
  if (!existing) {
    await prisma.adminUser.create({ data: { email: ADMIN_EMAIL, passwordHash: ADMIN_PASSWORD_HASH } })
    console.log('Admin-Konto erstellt:', ADMIN_EMAIL)
    return
  }
  // Nur ersetzen, wenn noch das alte, unsichere Standard-Passwort gesetzt ist.
  // Ein selbst gewähltes Passwort bleibt unangetastet.
  if (await bcrypt.compare(LEGACY_DEFAULT_PASSWORD, existing.passwordHash)) {
    await prisma.adminUser.update({ where: { id: existing.id }, data: { passwordHash: ADMIN_PASSWORD_HASH } })
    console.log('Unsicheres Standard-Passwort des Admins wurde ersetzt (neues Passwort siehe Admin-Anleitung).')
  }
}

// ── Demo-Daten (nur bei einer komplett leeren Datenbank) ──────────────────────
async function seedDemoData() {
  const [productCount, categoryCount] = await Promise.all([prisma.product.count(), prisma.category.count()])
  if (productCount > 0 || categoryCount > 0) return // Shop ist schon eingerichtet → nichts anfassen

  const names = [
    ['Taschen', 'taschen'],
    ['Wohnen', 'wohnen'],
    ['Kleidung', 'kleidung'],
    ['Küche', 'kueche'],
    ['Beleuchtung', 'beleuchtung'],
  ] as const
  const categories = await Promise.all(names.map(([name, slug]) => prisma.category.create({ data: { name, slug } })))
  const [taschen, wohnen, kleidung, kueche, beleuchtung] = categories

  const img = (id: string) => `https://images.unsplash.com/${id}?q=80&w=800&auto=format&fit=crop`
  const products = [
    { name: 'Artisan Leder-Shopper', slug: 'artisan-leder-shopper', price: 249, categoryId: taschen.id, featured: true, images: [img('photo-1590874103328-eac38a683ce7')], description: '<p>Handgefertigter Shopper aus hochwertigem Leder. Jedes Stück ist ein Unikat mit einzigartiger Maserung.</p>' },
    { name: 'Minimalistische Keramik-Vase', slug: 'minimalistische-keramik-vase', price: 89, categoryId: wohnen.id, featured: true, images: [img('photo-1610701596007-11502861dcfa')], description: '<p>Handgefertigte Keramikvase im minimalistischen Stil. Perfekt für moderne Wohnräume.</p>' },
    { name: 'Handgewebter Seidenschal', slug: 'handgewebter-seidenschal', price: 129, categoryId: kleidung.id, featured: true, images: [img('photo-1606760227091-3dd870d97f1d')], description: '<p>Luxuriöser Seidenschal, sorgfältig von Hand gewebt. Zeitloser Stil für jede Jahreszeit.</p>' },
    { name: 'Holz-Servierbrett', slug: 'holz-servierbrett', price: 75, categoryId: kueche.id, images: [img('photo-1581783898377-1c85bf937427')], description: '<p>Handgefertigtes Servierbrett aus nachhaltigem Walnussholz. Ideal für Käse und Charcuterie.</p>' },
    { name: 'Leinen-Kissenbezug', slug: 'leinen-kissenbezug', price: 45, categoryId: wohnen.id, images: [img('photo-1584100936595-c0654b55a2e2')], description: '<p>Natürlicher Leinenstoff in zeitlosem Beige. Weich und atmungsaktiv.</p>' },
    { name: 'Schreibtischlampe aus Messing', slug: 'schreibtischlampe-messing', price: 185, categoryId: beleuchtung.id, images: [img('photo-1534073828943-f801091bb18c')], description: '<p>Elegante Schreibtischlampe aus poliertem Messing. Handgefertigt mit einstellbarem Arm.</p>' },
  ]
  for (const product of products) await prisma.product.create({ data: product })
  console.log('Demo-Kategorien und -Produkte für die leere Datenbank angelegt.')
}

// ── CMS-Bilder (nur fehlende Einträge anlegen, bestehende nie überschreiben) ──
async function seedCmsImages() {
  const defaultImages = [
    { key: 'home_brand_story', url: 'https://images.unsplash.com/photo-1452830978618-d6feae7d0ffa?q=80&w=1200&auto=format&fit=crop', alt: 'Handarbeit im Atelier', page: 'home', label: 'Startseite – Philosophie («Jeder Stich hat eine Seele»)' },
    { key: 'about_founder', url: '/images/inhaberin.jpg', alt: 'Jlonka Dubach', page: 'about', label: 'Über uns – Gründerin (rundes Porträt)' },
    { key: 'about_workshop_1', url: 'https://images.unsplash.com/photo-1516575150278-7718028e1924?q=80&w=800&auto=format&fit=crop', alt: 'Werkstatt', page: 'about', label: 'Über uns – Werkstatt Bild 1' },
    { key: 'about_workshop_2', url: 'https://images.unsplash.com/photo-1542332213-9b5a5a3fad35?q=80&w=800&auto=format&fit=crop', alt: 'Werkstatt', page: 'about', label: 'Über uns – Werkstatt Bild 2' },
    { key: 'craft_atelier', url: 'https://images.unsplash.com/photo-1516575150278-7718028e1924?q=80&w=1200&auto=format&fit=crop', alt: 'Atelier', page: 'craft', label: 'Handwerk – Atelier' },
  ]
  for (const image of defaultImages) {
    await prisma.websiteImage.upsert({ where: { key: image.key }, update: {}, create: image })
  }
}

async function main() {
  await seedAdmin()
  await seedDemoData()
  await seedCmsImages()
  console.log('Seed abgeschlossen.')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())

import { toSlug } from "@/lib/api-errors";
import { prisma } from "@/lib/prisma";

export interface ProductInput {
  name: string;
  slug: string;
  description: string;
  price: number;
  images: string[];
  stock: number;
  categoryId: number;
  active: boolean;
  featured: boolean;
}

/**
 * Prüft die Formulardaten eines Produkts und gibt entweder die bereinigten
 * Daten oder eine verständliche Fehlermeldung zurück.
 */
export function parseProductInput(body: Record<string, unknown>): { data: ProductInput } | { error: string } {
  const name = String(body.name ?? "").trim();
  if (!name) return { error: "Bitte einen Produktnamen eingeben." };

  const slug = toSlug(String(body.slug ?? "").trim() || name);
  if (!slug) return { error: "Der Slug (Web-Adresse) ist ungültig." };

  const price = Number(String(body.price ?? "").replace(",", "."));
  if (!Number.isFinite(price) || price < 0) return { error: "Bitte einen gültigen Preis eingeben (z. B. 49.90)." };

  const stock = Number.parseInt(String(body.stock ?? "0"), 10);
  if (!Number.isFinite(stock) || stock < 0) return { error: "Der Lagerbestand muss 0 oder grösser sein." };

  const categoryId = Number.parseInt(String(body.categoryId ?? ""), 10);
  if (!Number.isFinite(categoryId)) return { error: "Bitte eine Kategorie auswählen (zuerst unter «Kategorien» anlegen)." };

  const images = Array.isArray(body.images)
    ? body.images.filter((i): i is string => typeof i === "string" && i.trim() !== "")
    : [];

  return {
    data: {
      name,
      slug,
      description: String(body.description ?? ""),
      price: Math.round(price * 100) / 100,
      images,
      stock,
      categoryId,
      active: Boolean(body.active),
      featured: Boolean(body.featured),
    },
  };
}

export const MAX_FEATURED = 3;


/** Sorgt dafür, dass der Slug eindeutig ist (hängt bei Bedarf -2, -3 … an). */
export async function uniqueSlug(base: string, excludeId?: number): Promise<string> {
  let candidate = base;
  for (let i = 2; i < 200; i++) {
    const existing = await prisma.product.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}
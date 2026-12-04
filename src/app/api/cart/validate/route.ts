import { prisma } from "@/lib/prisma";

// Liefert die aktuellen Daten (Preis, Lager, Verfügbarkeit) der Artikel im Warenkorb,
// damit der Warenkorb nie veraltete Preise anzeigt.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const ids: number[] = (Array.isArray(body.ids) ? body.ids : [])
    .map((id: unknown) => Number(id))
    .filter((id: number) => Number.isInteger(id))
    .slice(0, 100);

  if (!ids.length) return Response.json([]);

  const products = await prisma.product.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, price: true, images: true, stock: true, active: true },
  });

  return Response.json(
    products.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      image: p.images[0] ?? "",
      stock: p.stock,
      available: p.active && p.stock > 0,
    }))
  );
}

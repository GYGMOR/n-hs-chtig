import { prisma } from "@/lib/prisma";
import { adminApiGuard } from "@/lib/admin-auth";
import { isPrismaError } from "@/lib/api-errors";
import { MAX_FEATURED, parseProductInput, uniqueSlug } from "@/lib/product-input";

export async function GET() {
  const denied = await adminApiGuard();
  if (denied) return denied;

  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
  return Response.json(products);
}

export async function POST(req: Request) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  const body = await req.json().catch(() => ({}));
  const parsed = parseProductInput(body);
  if ("error" in parsed) return Response.json({ error: parsed.error }, { status: 400 });
  const data = parsed.data;
  data.slug = await uniqueSlug(data.slug);

  if (data.featured) {
    const featuredCount = await prisma.product.count({ where: { featured: true } });
    if (featuredCount >= MAX_FEATURED) {
      return Response.json({ error: `Maximal ${MAX_FEATURED} Produkte auf der Startseite erlaubt.` }, { status: 400 });
    }
  }

  try {
    const product = await prisma.product.create({ data, include: { category: true } });
    return Response.json(product, { status: 201 });
  } catch (err) {
    if (isPrismaError(err, "P2002")) {
      return Response.json({ error: `Der Slug «${data.slug}» wird schon von einem anderen Produkt verwendet. Bitte einen anderen wählen.` }, { status: 409 });
    }
    if (isPrismaError(err, "P2003")) {
      return Response.json({ error: "Die gewählte Kategorie existiert nicht mehr." }, { status: 400 });
    }
    console.error("Produkt erstellen fehlgeschlagen:", err);
    return Response.json({ error: "Produkt konnte nicht gespeichert werden." }, { status: 500 });
  }
}

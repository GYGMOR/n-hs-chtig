import { prisma } from "@/lib/prisma";
import { adminApiGuard } from "@/lib/admin-auth";
import { isPrismaError } from "@/lib/api-errors";
import { MAX_FEATURED, parseProductInput, uniqueSlug } from "@/lib/product-input";

async function featuredLimitReached(excludeId: number) {
  const others = await prisma.product.count({ where: { featured: true, NOT: { id: excludeId } } });
  return others >= MAX_FEATURED;
}

// Produkt komplett speichern (Bearbeiten-Formular)
export async function PUT(req: Request, ctx: RouteContext<"/api/admin/products/[id]">) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  const id = Number((await ctx.params).id);
  const body = await req.json().catch(() => ({}));
  const parsed = parseProductInput(body);
  if ("error" in parsed) return Response.json({ error: parsed.error }, { status: 400 });
  const data = parsed.data;
  data.slug = await uniqueSlug(data.slug, id);

  if (data.featured && (await featuredLimitReached(id))) {
    return Response.json({ error: `Maximal ${MAX_FEATURED} Produkte auf der Startseite erlaubt.` }, { status: 400 });
  }

  try {
    const product = await prisma.product.update({ where: { id }, data, include: { category: true } });
    return Response.json(product);
  } catch (err) {
    if (isPrismaError(err, "P2002")) {
      return Response.json({ error: `Der Slug «${data.slug}» wird schon von einem anderen Produkt verwendet.` }, { status: 409 });
    }
    if (isPrismaError(err, "P2025")) {
      return Response.json({ error: "Produkt nicht gefunden." }, { status: 404 });
    }
    console.error("Produkt speichern fehlgeschlagen:", err);
    return Response.json({ error: "Produkt konnte nicht gespeichert werden." }, { status: 500 });
  }
}

// Einzelne Felder ändern (z. B. sichtbar/unsichtbar, Startseite) ohne den Rest zu überschreiben
export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/products/[id]">) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  const id = Number((await ctx.params).id);
  const body = await req.json().catch(() => ({}));
  const data: { active?: boolean; featured?: boolean; stock?: number } = {};

  if (typeof body.active === "boolean") data.active = body.active;
  if (typeof body.featured === "boolean") data.featured = body.featured;
  if (body.stock !== undefined) {
    const stock = Number.parseInt(String(body.stock), 10);
    if (!Number.isFinite(stock) || stock < 0) return Response.json({ error: "Ungültiger Lagerbestand" }, { status: 400 });
    data.stock = stock;
  }

  if (data.featured && (await featuredLimitReached(id))) {
    return Response.json({ error: `Maximal ${MAX_FEATURED} Produkte auf der Startseite erlaubt.` }, { status: 400 });
  }

  try {
    const product = await prisma.product.update({ where: { id }, data, include: { category: true } });
    return Response.json(product);
  } catch (err) {
    if (isPrismaError(err, "P2025")) return Response.json({ error: "Produkt nicht gefunden." }, { status: 404 });
    console.error("Produkt aktualisieren fehlgeschlagen:", err);
    return Response.json({ error: "Änderung fehlgeschlagen." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/products/[id]">) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  const id = Number((await ctx.params).id);

  // Produkte mit Bestellungen dürfen nicht gelöscht werden (sonst fehlen sie in den Bestellungen)
  const orderCount = await prisma.orderItem.count({ where: { productId: id } });
  if (orderCount > 0) {
    return Response.json(
      {
        error: "Dieses Produkt wurde bereits bestellt und kann deshalb nicht gelöscht werden. Blende es stattdessen aus (Auge-Symbol) – dann ist es im Shop nicht mehr sichtbar.",
        canDeactivate: true,
      },
      { status: 409 }
    );
  }

  try {
    await prisma.product.delete({ where: { id } });
    return new Response(null, { status: 204 });
  } catch (err) {
    if (isPrismaError(err, "P2025")) return new Response(null, { status: 204 });
    console.error("Produkt löschen fehlgeschlagen:", err);
    return Response.json({ error: "Löschen fehlgeschlagen." }, { status: 500 });
  }
}

import { prisma } from "@/lib/prisma";
import { adminApiGuard } from "@/lib/admin-auth";
import { isPrismaError, toSlug } from "@/lib/api-errors";

export async function PUT(req: Request, ctx: RouteContext<"/api/admin/categories/[id]">) {
  const denied = await adminApiGuard();
  if (denied) return denied;
  const { id } = await ctx.params;
  const { name } = await req.json().catch(() => ({}));
  if (!name?.trim()) return Response.json({ error: "Bitte einen Namen eingeben." }, { status: 400 });
  const slug = toSlug(name);
  try {
    const category = await prisma.category.update({ where: { id: Number(id) }, data: { name: name.trim(), slug } });
    return Response.json(category);
  } catch (err) {
    if (isPrismaError(err, "P2002")) {
      return Response.json({ error: `Die Kategorie «${name.trim()}» gibt es schon.` }, { status: 409 });
    }
    console.error("Kategorie speichern fehlgeschlagen:", err);
    return Response.json({ error: "Kategorie konnte nicht gespeichert werden." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/categories/[id]">) {
  const denied = await adminApiGuard();
  if (denied) return denied;
  const { id } = await ctx.params;
  const count = await prisma.product.count({ where: { categoryId: Number(id) } });
  if (count > 0) {
    return Response.json(
      { error: `Diese Kategorie hat noch ${count} Produkt${count === 1 ? "" : "e"}. Bitte die Produkte zuerst einer anderen Kategorie zuweisen oder löschen.` },
      { status: 409 }
    );
  }
  await prisma.category.delete({ where: { id: Number(id) } }).catch(() => null);
  return new Response(null, { status: 204 });
}

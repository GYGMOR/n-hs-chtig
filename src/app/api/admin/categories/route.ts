import { prisma } from "@/lib/prisma";
import { adminApiGuard } from "@/lib/admin-auth";
import { isPrismaError, toSlug } from "@/lib/api-errors";

export async function GET() {
  const denied = await adminApiGuard();
  if (denied) return denied;
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return Response.json(categories);
}

export async function POST(req: Request) {
  const denied = await adminApiGuard();
  if (denied) return denied;
  const { name } = await req.json().catch(() => ({}));
  if (!name?.trim()) return Response.json({ error: "Bitte einen Namen eingeben." }, { status: 400 });
  const slug = toSlug(name);
  if (!slug) return Response.json({ error: "Der Name enthält keine gültigen Zeichen." }, { status: 400 });
  try {
    const category = await prisma.category.create({ data: { name: name.trim(), slug } });
    return Response.json(category, { status: 201 });
  } catch (err) {
    if (isPrismaError(err, "P2002")) {
      return Response.json({ error: `Die Kategorie «${name.trim()}» gibt es schon.` }, { status: 409 });
    }
    console.error("Kategorie erstellen fehlgeschlagen:", err);
    return Response.json({ error: "Kategorie konnte nicht erstellt werden." }, { status: 500 });
  }
}

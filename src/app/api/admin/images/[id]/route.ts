import { prisma } from "@/lib/prisma";
import { adminApiGuard } from "@/lib/admin-auth";

export async function PUT(req: Request, ctx: RouteContext<"/api/admin/images/[id]">) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  try {
    const { id } = await ctx.params;
    const body = await req.json();
    const { url, alt } = body;

    const image = await prisma.websiteImage.update({
      where: { id: Number(id) },
      data: {
        url: url !== undefined ? url : undefined,
        alt: alt !== undefined ? alt : undefined,
      },
    });

    return Response.json(image);
  } catch (err) {
    console.error("PUT CMS image error:", err);
    return Response.json({ error: "Fehler beim Aktualisieren des CMS-Bildes" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/images/[id]">) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  try {
    const { id } = await ctx.params;

    // Resetting the image payload (clearing url) so the placeholder state triggers
    const image = await prisma.websiteImage.update({
      where: { id: Number(id) },
      data: { url: "" },
    });

    return Response.json(image);
  } catch (err) {
    console.error("DELETE CMS image error:", err);
    return Response.json({ error: "Fehler beim Löschen des CMS-Bildes" }, { status: 500 });
  }
}

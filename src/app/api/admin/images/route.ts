import { adminApiGuard } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  try {
    const images = await prisma.websiteImage.findMany({
      orderBy: { key: "asc" }
    });
    return Response.json(images);
  } catch (err) {
    console.error("GET CMS images error:", err);
    return Response.json({ error: "Fehler beim Laden der CMS-Bilder" }, { status: 500 });
  }
}

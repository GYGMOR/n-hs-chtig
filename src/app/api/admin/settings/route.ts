import { prisma } from "@/lib/prisma";
import { adminApiGuard } from "@/lib/admin-auth";
import { getSettings, SETTING_KEYS } from "@/lib/settings";

export async function GET() {
  const denied = await adminApiGuard();
  if (denied) return denied;
  return Response.json(await getSettings());
}

export async function PUT(req: Request) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Ungültige Daten" }, { status: 400 });
  }

  const updates: { key: string; value: string }[] = [];
  for (const [key, raw] of Object.entries(body)) {
    if (!(SETTING_KEYS as string[]).includes(key)) continue;
    const value = typeof raw === "string" ? raw.trim() : String(raw ?? "");
    updates.push({ key, value });
  }

  // Zahlenfelder prüfen
  for (const key of ["shippingCost", "freeShippingFrom"]) {
    const entry = updates.find((u) => u.key === key);
    if (entry && entry.value !== "") {
      const normalized = entry.value.replace(",", ".");
      const n = Number(normalized);
      if (!Number.isFinite(n) || n < 0) {
        return Response.json(
          { error: key === "shippingCost" ? "Versandkosten müssen eine Zahl sein (z. B. 15 oder 9.50)." : "«Gratisversand ab» muss eine Zahl sein oder leer bleiben." },
          { status: 400 }
        );
      }
      entry.value = String(n);
    }
  }

  // Social-Media-Links müssen mit https:// beginnen
  for (const key of ["instagramUrl", "facebookUrl"]) {
    const entry = updates.find((u) => u.key === key);
    if (entry && entry.value !== "" && !/^https?:\/\//i.test(entry.value)) {
      entry.value = `https://${entry.value}`;
    }
  }

  await prisma.$transaction(
    updates.map((u) =>
      prisma.siteSetting.upsert({
        where: { key: u.key },
        update: { value: u.value },
        create: { key: u.key, value: u.value },
      })
    )
  );

  return Response.json(await getSettings());
}

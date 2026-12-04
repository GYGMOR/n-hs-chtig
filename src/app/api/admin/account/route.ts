import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { adminApiGuard, getAdminEmail } from "@/lib/admin-auth";

// Passwort des angemeldeten Admins ändern
export async function PUT(req: Request) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  const { email, currentPassword, newPassword } = await req.json().catch(() => ({}));

  // E-Mail aus dem Login-Token, sonst aus dem Formular
  const adminEmail = (await getAdminEmail()) ?? (typeof email === "string" ? email : null);
  if (!adminEmail) {
    return Response.json({ error: "Bitte melde dich neu an und versuche es nochmals." }, { status: 400 });
  }

  if (!currentPassword || !newPassword) {
    return Response.json({ error: "Bitte aktuelles und neues Passwort eingeben." }, { status: 400 });
  }
  if (String(newPassword).length < 10) {
    return Response.json({ error: "Das neue Passwort muss mindestens 10 Zeichen lang sein." }, { status: 400 });
  }

  const user = await prisma.adminUser.findFirst({
    where: { email: { equals: adminEmail, mode: "insensitive" } },
  });
  if (!user) {
    return Response.json({ error: "Admin-Konto nicht gefunden." }, { status: 404 });
  }

  const valid = await bcrypt.compare(String(currentPassword), user.passwordHash);
  if (!valid) {
    return Response.json({ error: "Das aktuelle Passwort ist falsch." }, { status: 400 });
  }

  await prisma.adminUser.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(String(newPassword), 12) },
  });

  return Response.json({ ok: true });
}

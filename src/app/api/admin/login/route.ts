import bcrypt from "bcryptjs";
import { normalizeEmail, signAdminToken } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { email, password } = await req.json().catch(() => ({}));

  if (!email || !password) {
    return Response.json({ error: "E-Mail und Passwort erforderlich" }, { status: 400 });
  }

  // E-Mail in beiden Schreibweisen akzeptieren (mit Umlauten oder als Punycode)
  const normalized = normalizeEmail(String(email));
  const user = await prisma.adminUser.findFirst({
    where: { email: { equals: normalized, mode: "insensitive" } },
  });
  if (!user) {
    return Response.json({ error: "E-Mail oder Passwort ist falsch" }, { status: 401 });
  }

  const valid = await bcrypt.compare(String(password), user.passwordHash);
  if (!valid) {
    return Response.json({ error: "E-Mail oder Passwort ist falsch" }, { status: 401 });
  }

  const token = await signAdminToken(user.email);
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": `admin_token=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=28800${secure}`,
    },
  });
}

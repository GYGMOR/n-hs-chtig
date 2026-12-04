import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { domainToASCII } from "node:url";

const SECRET = new TextEncoder().encode(process.env.ADMIN_JWT_SECRET ?? "fallback-secret");

export async function signAdminToken(email?: string): Promise<string> {
  return new SignJWT({ role: "admin", ...(email ? { email } : {}) })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("8h")
    .sign(SECRET);
}

export async function verifyAdminToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload.role === "admin";
  } catch {
    return false;
  }
}

/** Liefert die E-Mail aus dem Admin-Token (falls vorhanden). */
export async function getAdminEmail(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload.role === "admin" && typeof payload.email === "string" ? payload.email : null;
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token || !(await verifyAdminToken(token))) {
    redirect("/admin/login");
  }
}

/**
 * Für API-Routen: gibt `null` zurück, wenn der Admin angemeldet ist,
 * sonst eine 401-Antwort, die direkt zurückgegeben werden kann.
 */
export async function adminApiGuard(): Promise<Response | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token || !(await verifyAdminToken(token))) {
    return Response.json({ error: "Nicht angemeldet – bitte neu einloggen." }, { status: 401 });
  }
  return null;
}

/**
 * Normalisiert E-Mail-Adressen: Kleinschreibung, Leerzeichen weg und
 * Umlaut-Domains in Punycode (made-by-nähsüchtig.ch → xn--made-by-nhschtig-3nb84b.ch).
 */
export function normalizeEmail(email: string): string {
  const trimmed = email.trim().toLowerCase();
  const at = trimmed.lastIndexOf("@");
  if (at < 0) return trimmed;
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1);
  const asciiDomain = domainToASCII(domain) || domain;
  return `${local}@${asciiDomain}`;
}

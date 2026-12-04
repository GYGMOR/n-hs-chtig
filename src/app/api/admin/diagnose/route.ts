import { adminApiGuard } from "@/lib/admin-auth";
import { readdir, stat } from "fs/promises";
import path from "path";

// Technische Diagnose (nur für angemeldete Admins!)
export async function GET() {
  const denied = await adminApiGuard();
  if (denied) return denied;

  const results: {
    cwd: string;
    sharpAvailable: boolean;
    sharpError: string | null;
    uploadsCount: number;
    uploadsError?: string;
    smtpConfigured: boolean;
    stripeConfigured: boolean;
  } = {
    cwd: process.cwd(),
    sharpAvailable: false,
    sharpError: null,
    uploadsCount: 0,
    smtpConfigured: !!process.env.SMTP_USER && !!process.env.SMTP_PASS,
    stripeConfigured: !!process.env.STRIPE_SECRET_KEY && !!process.env.STRIPE_WEBHOOK_SECRET,
  };

  try {
    const sharp = (await import("sharp")).default;
    results.sharpAvailable = typeof sharp === "function";
  } catch (err) {
    results.sharpError = err instanceof Error ? err.message : String(err);
  }

  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    const files = await readdir(uploadDir);
    for (const file of files) await stat(path.join(uploadDir, file));
    results.uploadsCount = files.length;
  } catch (err) {
    results.uploadsError = err instanceof Error ? err.message : String(err);
  }

  return Response.json(results);
}

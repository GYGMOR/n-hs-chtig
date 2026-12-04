import { sendContactEmail } from "@/lib/email";

export async function POST(req: Request) {
  const { name, email, message } = await req.json().catch(() => ({}));

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return Response.json({ error: "Bitte fülle alle Felder aus." }, { status: 400 });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return Response.json({ error: "Bitte gib eine gültige E-Mail-Adresse ein." }, { status: 400 });
  }

  if (name.length > 200 || message.length > 5000) {
    return Response.json({ error: "Die Nachricht ist zu lang (max. 5000 Zeichen)." }, { status: 400 });
  }

  try {
    await sendContactEmail({ name: name.trim(), email: email.trim(), message: message.trim() });
    return Response.json({ ok: true });
  } catch (err) {
    console.error("Kontaktformular Fehler:", err);
    return Response.json({ error: "Fehler beim Senden – bitte versuchen Sie es erneut oder schreiben Sie uns direkt per E-Mail." }, { status: 500 });
  }
}

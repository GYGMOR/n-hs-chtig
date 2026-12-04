import Stripe from "stripe";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSettings, shippingFor } from "@/lib/settings";

const ALLOWED_COUNTRIES = ["CH", "LI", "DE", "AT"];

interface CheckoutItem {
  id: number;
  quantity: number;
}

interface CheckoutForm {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
}

/** Macht aus "/uploads/x.webp" eine absolute URL – Stripe akzeptiert nur absolute Bild-URLs. */
function absoluteImageUrl(src: string | undefined, appUrl: string): string | null {
  if (!src) return null;
  if (/^https:\/\//i.test(src)) return src;
  if (src.startsWith("/") && /^https:\/\//i.test(appUrl)) return `${appUrl.replace(/\/$/, "")}${src}`;
  return null; // lokal (http://localhost) kann Stripe die Bilder ohnehin nicht laden
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawItems: unknown[] = Array.isArray(body.items) ? body.items : [];
    const form: CheckoutForm = body.form ?? {};

    // ── Eingaben prüfen ────────────────────────────────────────────────────
    const items: CheckoutItem[] = rawItems
      .map((i) => {
        const item = i as { id?: unknown; quantity?: unknown };
        return { id: Number(item.id), quantity: Math.floor(Number(item.quantity)) };
      })
      .filter((i) => Number.isInteger(i.id) && i.quantity > 0 && i.quantity <= 99);

    if (!items.length) {
      return Response.json({ error: "Dein Warenkorb ist leer." }, { status: 400 });
    }

    const required: (keyof CheckoutForm)[] = ["firstName", "lastName", "email", "address", "city", "postalCode", "country"];
    for (const field of required) {
      if (!String(form[field] ?? "").trim()) {
        return Response.json({ error: "Bitte fülle alle Pflichtfelder aus." }, { status: 400 });
      }
    }
    const email = String(form.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "Bitte gib eine gültige E-Mail-Adresse ein." }, { status: 400 });
    }
    const country = String(form.country).toUpperCase();
    if (!ALLOWED_COUNTRIES.includes(country)) {
      return Response.json({ error: "In dieses Land liefern wir leider nicht." }, { status: 400 });
    }

    // ── Preise & Lager IMMER aus der Datenbank (nie vom Browser übernehmen) ──
    const dbProducts = await prisma.product.findMany({ where: { id: { in: items.map((i) => i.id) } } });
    const lines: { id: number; name: string; price: number; quantity: number; image?: string }[] = [];
    for (const item of items) {
      const product = dbProducts.find((p) => p.id === item.id);
      if (!product || !product.active) {
        return Response.json({ error: "Ein Artikel in deinem Warenkorb ist nicht mehr verfügbar. Bitte entferne ihn." }, { status: 400 });
      }
      if (product.stock < item.quantity) {
        return Response.json(
          { error: product.stock > 0 ? `«${product.name}» ist nur noch ${product.stock}× verfügbar.` : `«${product.name}» ist leider ausverkauft.` },
          { status: 400 }
        );
      }
      lines.push({ id: product.id, name: product.name, price: product.price, quantity: item.quantity, image: product.images[0] });
    }

    const settings = await getSettings();
    const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
    const shipping = shippingFor(settings, subtotal);

    if (!process.env.STRIPE_SECRET_KEY) {
      console.error("STRIPE_SECRET_KEY fehlt – Checkout nicht möglich");
      return Response.json({ error: "Die Online-Zahlung ist im Moment nicht verfügbar. Bitte kontaktiere uns per E-Mail." }, { status: 503 });
    }
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = lines.map((l) => {
      const image = absoluteImageUrl(l.image, appUrl);
      return {
        price_data: {
          currency: "chf",
          product_data: { name: l.name, ...(image ? { images: [image] } : {}) },
          unit_amount: Math.round(l.price * 100),
        },
        quantity: l.quantity,
      };
    });
    if (shipping > 0) {
      lineItems.push({
        price_data: { currency: "chf", product_data: { name: "Versand" }, unit_amount: Math.round(shipping * 100) },
        quantity: 1,
      });
    }

    // Kompakte Artikelliste für den Webhook (Stripe erlaubt max. 500 Zeichen pro Metadaten-Feld)
    const itemsMeta = lines.map((l) => `${l.id}:${l.quantity}:${l.price.toFixed(2)}`).join(";");
    if (itemsMeta.length > 500) {
      return Response.json({ error: "Zu viele verschiedene Artikel in einer Bestellung. Bitte teile die Bestellung auf." }, { status: 400 });
    }

    const clip = (v: unknown) => String(v ?? "").trim().slice(0, 450);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "de",
      line_items: lineItems,
      customer_email: email,
      metadata: {
        customerName: clip(`${form.firstName} ${form.lastName}`),
        customerEmail: email,
        phone: clip(form.phone),
        address: clip(form.address),
        city: clip(form.city),
        postalCode: clip(form.postalCode),
        country,
        shipping: shipping.toFixed(2),
        items: itemsMeta,
      },
      success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/checkout/cancel`,
    });

    return Response.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return Response.json({ error: "Der Checkout ist fehlgeschlagen. Bitte versuche es nochmals." }, { status: 500 });
  }
}

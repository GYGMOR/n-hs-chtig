import Stripe from "stripe";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { isPrismaError } from "@/lib/api-errors";
import { sendOrderConfirmation } from "@/lib/email";
import { generateOrderPdf } from "@/lib/order-pdf";

export async function POST(req: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    console.error("Stripe ist nicht konfiguriert (STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET fehlen)");
    return new Response("Stripe not configured", { status: 500 });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  if (!sig) return new Response("Missing signature", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("Webhook signature error:", err);
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    // Bei verzögerten Zahlungsarten kommt "completed" vor der eigentlichen Zahlung
    if (session.payment_status === "paid" || session.payment_status === "no_payment_required") {
      await fulfillOrder(session);
    }
  }

  return new Response("OK", { status: 200 });
}

interface CartLine {
  id: number;
  quantity: number;
  price: number;
  name?: string;
}

/** Liest die Artikel aus den Stripe-Metadaten (neues kompaktes Format + altes JSON-Format). */
function parseItems(meta: Record<string, string>): CartLine[] {
  if (meta.items) {
    return meta.items
      .split(";")
      .map((part) => {
        const [id, quantity, price] = part.split(":");
        return { id: Number(id), quantity: Number(quantity), price: Number(price) };
      })
      .filter((l) => Number.isInteger(l.id) && l.quantity > 0 && Number.isFinite(l.price));
  }
  if (meta.cartItems) {
    try {
      return JSON.parse(meta.cartItems);
    } catch {
      return [];
    }
  }
  return [];
}

async function fulfillOrder(session: Stripe.Checkout.Session) {
  // Doppelte Webhooks (Stripe sendet manchmal mehrfach) ignorieren
  const existing = await prisma.order.findUnique({ where: { stripeSessionId: session.id } });
  if (existing) return;

  const meta = (session.metadata ?? {}) as Record<string, string>;
  const cartItems = parseItems(meta);
  if (!cartItems.length) {
    console.error("Webhook: keine Artikel in den Metadaten", session.id);
    return;
  }

  const products = await prisma.product.findMany({ where: { id: { in: cartItems.map((i) => i.id) } } });
  const nameOf = (id: number, fallback?: string) => products.find((p) => p.id === id)?.name ?? fallback ?? `Artikel #${id}`;

  const subtotal = Math.round(cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100;
  const shipping = meta.shipping !== undefined ? Number(meta.shipping) : 15;
  const total = session.amount_total != null ? session.amount_total / 100 : subtotal + shipping;

  let order;
  try {
    order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          stripeSessionId: session.id,
          status: "PAID",
          customerName: meta.customerName || session.customer_details?.name || "Kunde",
          customerEmail: (meta.customerEmail || session.customer_details?.email || "").toLowerCase().trim(),
          shippingAddress: {
            address: meta.address ?? "",
            city: meta.city ?? "",
            postalCode: meta.postalCode ?? "",
            country: meta.country ?? "",
            phone: meta.phone ?? "",
          },
          subtotal,
          shipping,
          total,
          items: {
            create: cartItems
              .filter((item) => products.some((p) => p.id === item.id))
              .map((item) => ({ productId: item.id, quantity: item.quantity, price: item.price })),
          },
        },
      });

      // Lagerbestand reduzieren (nie unter 0)
      for (const item of cartItems) {
        await tx.product.updateMany({
          where: { id: item.id, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
      }
      return created;
    });
  } catch (err) {
    if (isPrismaError(err, "P2002")) return; // gleichzeitig schon verarbeitet
    throw err;
  }

  try {
    const addr = order.shippingAddress as { address: string; city: string; postalCode: string; country: string };
    const emailData = {
      orderId: order.id,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      items: cartItems.map((i) => ({ name: nameOf(i.id, i.name), quantity: i.quantity, price: i.price })),
      subtotal: order.subtotal,
      shipping: order.shipping,
      total: order.total,
      shippingAddress: {
        address: addr.address ?? "",
        city: addr.city ?? "",
        postalCode: addr.postalCode ?? "",
        country: addr.country ?? "",
      },
      createdAt: order.createdAt,
    };

    const pdfBuffer = await generateOrderPdf(emailData);
    await sendOrderConfirmation(emailData, pdfBuffer);
  } catch (err) {
    console.error("E-Mail/PDF Fehler:", err);
  }
}

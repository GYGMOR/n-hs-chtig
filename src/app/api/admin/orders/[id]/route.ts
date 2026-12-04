import { prisma } from "@/lib/prisma";
import { adminApiGuard } from "@/lib/admin-auth";
import { isPrismaError } from "@/lib/api-errors";
import { sendShippingNotification } from "@/lib/email";

const VALID_STATUS = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
type Status = (typeof VALID_STATUS)[number];

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/orders/[id]">) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  const { id } = await ctx.params;
  const { status } = (await req.json().catch(() => ({}))) as { status?: Status };

  if (!status || !VALID_STATUS.includes(status)) {
    return Response.json({ error: "Ungültiger Status" }, { status: 400 });
  }

  try {
    const prev = await prisma.order.findUnique({ where: { id } });
    if (!prev) return Response.json({ error: "Bestellung nicht gefunden" }, { status: 404 });

    const order = await prisma.order.update({ where: { id }, data: { status } });

    let emailSent = false;
    if (prev.status !== "SHIPPED" && status === "SHIPPED") {
      try {
        await sendShippingNotification({ id: order.id, customerName: order.customerName, customerEmail: order.customerEmail });
        emailSent = true;
      } catch (err) {
        console.error("Versand-E-Mail Fehler:", err);
      }
    }

    return Response.json({ ...order, emailSent });
  } catch (err) {
    if (isPrismaError(err, "P2025")) return Response.json({ error: "Bestellung nicht gefunden" }, { status: 404 });
    console.error("Bestellstatus ändern fehlgeschlagen:", err);
    return Response.json({ error: "Status konnte nicht geändert werden" }, { status: 500 });
  }
}

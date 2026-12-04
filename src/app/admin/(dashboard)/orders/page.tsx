import { prisma } from "@/lib/prisma";
import OrdersTable from "@/components/admin/OrdersTable";
import { Download } from "lucide-react";

export const dynamic = "force-dynamic";

async function getOrders() {
  return prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      items: { include: { product: { select: { name: true } } } },
    },
  });
}

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  let orders: Awaited<ReturnType<typeof getOrders>> = [];
  let fetchError = "";

  try {
    orders = await getOrders();
  } catch (err) {
    console.error("Bestellungen laden fehlgeschlagen:", err);
    fetchError = err instanceof Error ? err.message : "Unbekannter Fehler";
  }

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Bestellungen <span className="ml-2 text-sm font-normal text-gray-400">({orders.length})</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">Status «Versendet» wählen = Kunde erhält automatisch eine Versand-E-Mail.</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Datei-Download über API-Route */}
        <a
          href="/api/admin/orders/export"
          className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:border-gray-400 transition-colors"
        >
          <Download className="w-4 h-4" /> Excel/CSV-Export
        </a>
      </div>

      {fetchError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">Fehler beim Laden: {fetchError}</div>
      )}

      <OrdersTable orders={orders} initialStatus={status ?? "all"} />
    </div>
  );
}

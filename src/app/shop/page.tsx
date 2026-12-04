import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ProductGrid from "@/components/ProductGrid";

export const metadata: Metadata = { title: "Shop" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const initialQuery = Array.isArray(q) ? q[0] ?? "" : q ?? "";

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { active: true },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="pt-28 sm:pt-32 pb-24 px-4 sm:px-6 min-h-screen">
      <div className="container mx-auto max-w-7xl">
        <div className="mb-12 md:mb-16 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.4em] text-accent-rose mb-4 block">Shop</span>
          <h1 className="text-5xl md:text-7xl font-serif font-bold mb-6 text-foreground tracking-tight">Die Kollektion</h1>
          <p className="text-foreground/50 max-w-2xl mx-auto text-lg">
            Entdecke unsere sorgfältig kuratierte Auswahl an handgefertigten Unikaten. Jedes Stück ist mit Leidenschaft gefertigt.
          </p>
        </div>
        <ProductGrid key={initialQuery} products={products} categories={categories} initialQuery={initialQuery} />
      </div>
    </div>
  );
}

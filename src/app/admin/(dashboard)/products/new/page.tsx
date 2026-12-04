import { prisma } from "@/lib/prisma";
import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const [categories, featuredCount] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.count({ where: { featured: true } }),
  ]);

  return (
    <div>
      <Link href="/admin/products" className="text-sm text-gray-500 hover:text-gray-900">← Zurück zu den Produkten</Link>
      <h1 className="text-2xl font-bold text-gray-900 mt-2 mb-6">Neues Produkt</h1>
      <ProductForm categories={categories} featuredCount={featuredCount} />
    </div>
  );
}

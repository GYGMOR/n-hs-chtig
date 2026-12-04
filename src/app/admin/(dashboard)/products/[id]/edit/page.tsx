import { prisma } from "@/lib/prisma";
import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const [product, categories, featuredCount] = await Promise.all([
    prisma.product.findUnique({ where: { id: Number(id) } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.count({ where: { featured: true } }),
  ]);

  if (!product) notFound();

  return (
    <div>
      <Link href="/admin/products" className="text-sm text-gray-500 hover:text-gray-900">← Zurück zu den Produkten</Link>
      <h1 className="text-2xl font-bold text-gray-900 mt-2 mb-6">Produkt bearbeiten</h1>
      <ProductForm
        categories={categories}
        productId={product.id}
        featuredCount={featuredCount}
        initial={{
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: String(product.price),
          stock: String(product.stock),
          categoryId: String(product.categoryId),
          active: product.active,
          featured: product.featured,
          images: product.images,
        }}
      />
    </div>
  );
}

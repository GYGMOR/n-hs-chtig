import type { Metadata } from "next";
import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: "Admin-Center",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Zusätzlich zur Proxy-Prüfung: nur angemeldete Admins sehen das Admin-Center
  await requireAdmin();

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav />
      <main className="lg:ml-64 px-4 sm:px-6 lg:px-8 pt-24 lg:pt-8 pb-12">{children}</main>
    </div>
  );
}

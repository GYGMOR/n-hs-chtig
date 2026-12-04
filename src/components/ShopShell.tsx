"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackgroundSystem from "@/components/BackgroundSystem";
import { SiteSettingsProvider, type PublicSettings } from "@/components/SiteSettingsProvider";

export default function ShopShell({ children, settings }: { children: React.ReactNode; settings: PublicSettings }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <SiteSettingsProvider settings={settings}>
      {isAdmin ? (
        children
      ) : (
        <>
          <BackgroundSystem />
          <Navbar />
          <main className="relative z-10 flex min-h-screen flex-col">
            <div className="flex-grow">{children}</div>
            <Footer />
          </main>
        </>
      )}
    </SiteSettingsProvider>
  );
}

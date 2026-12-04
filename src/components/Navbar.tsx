"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Menu, X, Search, User } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { useHydrated } from "@/lib/use-hydrated";

const navLinks = [
  { name: "Shop", href: "/shop" },
  { name: "Über uns", href: "/about" },
  { name: "Handwerk", href: "/craft" },
  { name: "Kontakt", href: "/contact" },
];

export default function Navbar() {
  const settings = useSiteSettings();
  const pathname = usePathname();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const itemCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const mounted = useHydrated();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    const frame = requestAnimationFrame(handleScroll);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Menü schliessen und Scrollen sperren, solange das mobile Menü offen ist
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    setIsMobileMenuOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${isScrolled ? "py-3 sm:py-4" : "py-4 sm:py-8"}`}>
      <div className="container mx-auto px-3 sm:px-6 max-w-7xl">
        <div
          className={`relative flex items-center justify-between gap-4 rounded-[24px] sm:rounded-[32px] border transition-all duration-700 px-4 sm:px-8 ${
            isScrolled || searchOpen ? "glass-premium py-3" : "border-transparent py-3 sm:py-4"
          }`}
        >
          {isScrolled && <div className="absolute bottom-0 left-10 right-10 h-[2px] stitch-border opacity-20" />}

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 sm:gap-4 group shrink-0" aria-label="Zur Startseite">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-foreground flex items-center justify-center text-background font-bold text-xl sm:text-2xl shadow-xl group-hover:rotate-6 transition-transform duration-500">
              N
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-xl sm:text-2xl tracking-tight text-foreground leading-none">
                {settings.brandName}
              </span>
              <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.4em] text-accent-rose font-bold mt-1">Artisan Atelier</span>
            </div>
          </Link>

          {/* Navigation (Desktop) */}
          <div className="hidden lg:flex flex-1 items-center justify-center gap-8 xl:gap-12">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-[11px] font-bold uppercase tracking-[0.3em] xl:tracking-[0.4em] transition-all duration-300 relative group ${
                  isActive(link.href) ? "text-accent-rose" : "text-foreground/50 hover:text-accent-rose"
                }`}
              >
                {link.name}
                <span
                  className={`absolute -bottom-2 left-0 h-[2px] bg-accent-rose transition-all duration-300 ${
                    isActive(link.href) ? "w-full" : "w-0 group-hover:w-full"
                  }`}
                />
              </Link>
            ))}
          </div>

          {/* Aktionen */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setSearchOpen((o) => !o)}
              aria-label="Produkte suchen"
              className="hidden md:flex p-2 text-foreground/40 hover:text-accent-rose transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>
            <Link
              href="/portal"
              aria-label="Mein Konto"
              className="hidden md:flex w-12 h-12 rounded-2xl glass border-black/[0.08] items-center justify-center text-foreground hover:bg-foreground hover:text-background transition-all duration-700 shadow-sm"
            >
              <User className="w-5 h-5" />
            </Link>
            <Link href="/cart" className="relative group" aria-label={`Warenkorb (${mounted ? itemCount : 0} Artikel)`}>
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl glass border-black/[0.08] flex items-center justify-center text-foreground group-hover:bg-foreground group-hover:text-background transition-all duration-700 shadow-sm">
                <ShoppingCart className="w-5 h-5" />
              </div>
              {mounted && itemCount > 0 && (
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  key={itemCount}
                  className="absolute -top-2 -right-2 min-w-6 h-6 px-1 bg-accent-rose text-[11px] font-bold text-white flex items-center justify-center rounded-full border-2 border-background shadow-lg shadow-accent-rose/20 z-10"
                >
                  {itemCount}
                </motion.span>
              )}
            </Link>
            <button
              className="lg:hidden p-2 sm:p-3 text-foreground/60 hover:text-foreground transition-all"
              aria-label="Menü öffnen"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-7 h-7" />
            </button>
          </div>

          {/* Suchfeld (Desktop) */}
          <AnimatePresence>
            {searchOpen && (
              <motion.form
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                onSubmit={submitSearch}
                className="absolute right-4 sm:right-8 top-full mt-3 w-[min(420px,calc(100vw-2rem))] glass-premium rounded-2xl p-2 flex gap-2"
              >
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)}
                  placeholder="Wonach suchst du?"
                  className="flex-1 bg-surface-light rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-accent-rose/20"
                />
                <button type="submit" className="px-4 rounded-xl bg-foreground text-background text-sm font-bold hover:bg-accent-rose transition-colors">
                  Suchen
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobiles Menü */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed inset-0 z-[60] bg-background p-6 sm:p-10 flex flex-col overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-12">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-foreground flex items-center justify-center text-background font-bold text-xl">N</div>
                <span className="font-serif font-bold text-2xl text-foreground">{settings.brandName}</span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Menü schliessen"
                className="p-3 bg-black/[0.03] rounded-full text-foreground/60 hover:text-foreground"
              >
                <X className="w-7 h-7" />
              </button>
            </div>

            <form onSubmit={submitSearch} className="mb-10 flex gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Produkte suchen …"
                className="flex-1 bg-surface-light border border-black/[0.06] rounded-2xl px-5 py-4 outline-none focus:border-accent-rose"
              />
              <button type="submit" aria-label="Suchen" className="px-5 rounded-2xl bg-foreground text-background">
                <Search className="w-5 h-5" />
              </button>
            </form>

            <div className="flex flex-col gap-7">
              {[...navLinks, { name: "Mein Konto", href: "/portal" }, { name: "Warenkorb", href: "/cart" }].map((link, i) => (
                <motion.div key={link.name} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
                  <Link
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`text-4xl sm:text-5xl font-serif font-bold transition-colors ${
                      isActive(link.href) ? "text-accent-rose" : "text-foreground hover:text-accent-rose"
                    }`}
                  >
                    {link.name}
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

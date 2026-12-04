// Gemeinsames Layout für Impressum, AGB und Datenschutz
export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="pt-28 sm:pt-32 pb-24 px-4 sm:px-6 min-h-screen">
      <div className="container mx-auto max-w-3xl">
        <h1 className="text-4xl md:text-6xl font-serif font-bold mb-10 md:mb-12 text-foreground tracking-tight">{title}</h1>
        <div className="glass border-black/[0.05] p-6 sm:p-8 md:p-12 rounded-[32px]">{children}</div>
      </div>
    </div>
  );
}

/** Formatierung für die im Admin bearbeitbaren Rechtstexte */
export const legalProseClass =
  "text-foreground/70 leading-relaxed space-y-4 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-foreground [&_h2]:mt-10 [&_h2]:mb-3 first:[&_h2]:mt-0 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground [&_h3]:mt-6 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:text-foreground [&_a]:text-accent-rose [&_a]:underline";

import { getSettings } from "@/lib/settings";
import { getAdminEmail } from "@/lib/admin-auth";
import SettingsForm from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [settings, adminEmail] = await Promise.all([getSettings(), getAdminEmail()]);
  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900">Einstellungen</h1>
      <p className="text-sm text-gray-500 mt-1 mb-8">
        Alles, was hier steht, erscheint automatisch auf der Webseite (Footer, Kontaktseite, Impressum, E-Mails und Kaufbelege).
        Leere Felder werden auf der Webseite einfach ausgeblendet.
      </p>
      <SettingsForm initial={settings} adminEmail={adminEmail} />
    </div>
  );
}

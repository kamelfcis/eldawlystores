import { AdminPage, adminFilterChipClass } from "@/components/admin/admin-ui";
import { AdminError } from "@/components/admin/admin-error";
import { BrandingForm } from "@/components/admin/branding-form";
import { AdminNotificationEmailsForm, ShippingRatesPanel, WhatsappForm } from "@/components/admin/settings-forms";
import { formEmailsFromAdminSetting } from "@/lib/admin/notification-emails";
import { getAdminSettings } from "@/lib/admin/queries";
import { parseAdminSettingsTab } from "@/lib/admin/settings-tabs";
import { isR2Configured } from "@/lib/storage";
import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.admin.settingsTitle };
}

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const { messages } = await getI18n();
  const tab = parseAdminSettingsTab(params.tab);
  const { whatsapp, branding, adminNotificationEmails, rates, error } = await getAdminSettings();
  const r2Enabled = isR2Configured();
  const notificationForm = formEmailsFromAdminSetting(
    adminNotificationEmails,
    process.env.ADMIN_NOTIFICATION_EMAIL
  );
  const tabs = [
    { id: "branding" as const, label: messages.admin.branding },
    { id: "whatsapp" as const, label: messages.admin.whatsapp },
    { id: "emails" as const, label: messages.admin.orderEmails },
    { id: "shipping" as const, label: messages.admin.shippingRates },
  ];

  return (
    <AdminPage title={messages.admin.settings}>
      <AdminError message={error} />
      <nav
        className="sticky top-0 z-10 -mx-4 flex flex-wrap gap-2 border-b border-mist bg-fog px-4 py-2 md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:py-0"
        aria-label={messages.admin.settingsSections}
      >
        {tabs.map((item) => (
          <Link
            key={item.id}
            href={`/admin/settings?tab=${item.id}`}
            className={adminFilterChipClass(tab === item.id)}
            aria-current={tab === item.id ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      {tab === "branding" ? (
        <section className="rounded-[8px] border border-mist bg-paper-white p-4">
          <h2 className="mb-3 text-[14px] font-bold tracking-[0.038em]">{messages.admin.branding}</h2>
          <p className="mb-3 text-[14px] text-graphite">{messages.admin.brandingLead}</p>
          <BrandingForm branding={branding} r2Enabled={r2Enabled} />
        </section>
      ) : null}
      {tab === "whatsapp" ? (
        <section className="rounded-[8px] border border-mist bg-paper-white p-4">
          <h2 className="mb-3 text-[14px] font-bold tracking-[0.038em]">{messages.admin.whatsapp}</h2>
          <p className="mb-3 text-[14px] text-graphite">{messages.admin.whatsappLead}</p>
          <WhatsappForm number={whatsapp ?? ""} />
        </section>
      ) : null}
      {tab === "emails" ? (
        <section className="rounded-[8px] border border-mist bg-paper-white p-4">
          <h2 className="mb-3 text-[14px] font-bold tracking-[0.038em]">{messages.admin.orderEmails}</h2>
          <p className="mb-3 text-[14px] text-graphite">{messages.admin.orderEmailsLead}</p>
          <AdminNotificationEmailsForm
            key={`${notificationForm.emptyListSaved}:${notificationForm.inboxes
              .map((inbox) => `${inbox.email}:${inbox.enabled ? "1" : "0"}`)
              .join("|")}`}
            inboxes={notificationForm.inboxes}
            emptyListSaved={notificationForm.emptyListSaved}
          />
        </section>
      ) : null}
      {tab === "shipping" ? (
        <section className="space-y-4 rounded-[8px] border border-mist bg-paper-white p-4">
          <h2 className="text-[14px] font-bold tracking-[0.038em]">{messages.admin.shippingRates}</h2>
          <p className="text-[14px] text-graphite">{messages.admin.shippingLead}</p>
          <ShippingRatesPanel rates={rates} />
        </section>
      ) : null}
    </AdminPage>
  );
}

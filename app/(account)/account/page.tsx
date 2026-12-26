import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.account.title };
}

export default async function AccountDashboardPage() {
  const [admin, { messages }] = await Promise.all([isAdmin(), getI18n()]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{messages.account.dashboard}</h1>
      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">{messages.nav.orders}</CardTitle></CardHeader>
          <CardContent>
            <Link href="/account/orders" className="text-sm text-graphite hover:text-carbon-ink">
              {messages.account.viewOrders}
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">{messages.nav.profile}</CardTitle></CardHeader>
          <CardContent>
            <Link href="/account/profile" className="text-sm text-graphite hover:text-carbon-ink">
              {messages.account.editProfile}
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">{messages.nav.addresses}</CardTitle></CardHeader>
          <CardContent>
            <Link href="/account/addresses" className="text-sm text-graphite hover:text-carbon-ink">
              {messages.nav.addresses}
            </Link>
          </CardContent>
        </Card>
        {admin ? (
          <Card>
            <CardHeader><CardTitle className="text-base">{messages.nav.admin}</CardTitle></CardHeader>
            <CardContent>
              <Link href="/admin" className="text-sm text-graphite hover:text-carbon-ink">
                {messages.nav.admin}
              </Link>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}

import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFloaterLoader } from "@/components/layout/whatsapp-floater-loader";
import { StoreDeferredChrome } from "@/components/layout/store-deferred-chrome";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full min-w-0 flex-1 flex-col overflow-x-clip bg-retail-canvas text-retail-ink">
      <SiteHeader />
      <main className="mx-auto w-full min-w-0 max-w-[1440px] flex-1 px-4 pb-[calc(2.5rem+var(--safe-bottom))] pt-4 sm:pt-6">
        {children}
      </main>
      <Footer />
      <Suspense fallback={null}>
        <WhatsAppFloaterLoader />
      </Suspense>
      <StoreDeferredChrome />
    </div>
  );
}
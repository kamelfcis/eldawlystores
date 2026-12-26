import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { IBM_Plex_Mono, Tajawal } from "next/font/google";
import { QueryProvider } from "@/components/providers/query-provider";
import { CartProvider } from "@/components/cart/cart-provider";
import { CartDrawerProvider } from "@/components/cart/cart-drawer";
import { HapticProvider } from "@/components/providers/haptic-provider";
import { WishlistProvider } from "@/components/wishlist/wishlist-provider";
import { CompareProvider } from "@/components/compare/compare-provider";
import { ThemeSync } from "@/components/layout/theme-sync";
import { ProgressBar } from "@/components/loading/progress-bar";
import { AppToaster } from "@/components/ui/app-toaster";
import { LocaleProvider } from "@/components/i18n/locale-provider";
import { localeDir } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import "./globals.css";

const themeBoot = `(function(){try{if(location.pathname.indexOf("/admin")===0){document.documentElement.classList.remove("dark");return;}var t=localStorage.getItem("doly-theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.classList.toggle("dark",t==="dark");}catch(e){}})();`;

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { messages } = await getI18n();
  return {
    title: { default: "Doly Stores", template: "%s | Doly Stores" },
    description: messages.meta.description,
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
    applicationName: "Doly Stores",
    appleWebApp: {
      capable: true,
      title: "Doly",
      statusBarStyle: "default",
    },
    icons: {
      icon: [
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/icons/icon-192.png", sizes: "192x192" }],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1846d1",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, messages } = await getI18n();

  return (
    <html lang={locale} dir={localeDir(locale)} data-scroll-behavior="smooth" className={`${tajawal.variable} ${ibmPlexMono.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body className="min-h-full flex flex-col antialiased">
        <ThemeSync />
        <LocaleProvider locale={locale} messages={messages}>
          <Suspense fallback={null}>
            <ProgressBar />
          </Suspense>
          <QueryProvider>
            <CartProvider>
              <CartDrawerProvider>
                <HapticProvider>
                  <WishlistProvider>
                    <CompareProvider>
                      {children}
                      <AppToaster />
                    </CompareProvider>
                  </WishlistProvider>
                </HapticProvider>
              </CartDrawerProvider>
            </CartProvider>
          </QueryProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/components/i18n/locale-provider";

type NavLink = { href: string; label: string; exact?: boolean };

function isNavActive(pathname: string, href: string, exact?: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AccountNav({ admin }: { admin: boolean }) {
  const pathname = usePathname();
  const { messages } = useI18n();
  const navLinks: NavLink[] = [
    { href: "/account", label: messages.account.dashboard, exact: true },
    { href: "/account/orders", label: messages.nav.orders },
    { href: "/account/profile", label: messages.nav.profile },
    { href: "/account/addresses", label: messages.nav.addresses },
  ];

  return (
    <>
      {navLinks.map(({ href, label, exact }) => {
        const active = isNavActive(pathname, href, exact);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-[4px] px-1 py-0.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-carbon-ink",
              active
                ? "text-retail-ink underline decoration-retail-ink underline-offset-4"
                : "text-graphite hover:text-carbon-ink"
            )}
          >
            {label}
          </Link>
        );
      })}
      {admin ? (
        <Link
          href="/admin"
          className="rounded-[4px] px-1 py-0.5 text-graphite hover:text-carbon-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-carbon-ink"
        >
          {messages.nav.admin}
        </Link>
      ) : null}
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgePercent,
  House,
  Layers,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  Tag,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/components/i18n/locale-provider";

export function AdminNav() {
  const pathname = usePathname();
  const { messages } = useI18n();
  const navItems: { href: string; label: string; icon: LucideIcon }[] = [
    { href: "/admin", label: messages.admin.dashboard, icon: LayoutDashboard },
    { href: "/admin/orders", label: messages.admin.orders, icon: ShoppingBag },
    { href: "/admin/products", label: messages.admin.products, icon: Package },
    { href: "/admin/categories", label: messages.admin.categories, icon: Layers },
    { href: "/admin/brands", label: messages.admin.brands, icon: Tag },
    { href: "/admin/promotions", label: messages.admin.promotions, icon: BadgePercent },
    { href: "/admin/homepage", label: messages.admin.homepage, icon: House },
    { href: "/admin/settings", label: messages.admin.settings, icon: Settings },
  ];

  return (
    <nav className="flex flex-1 flex-col gap-1 px-3" aria-label={messages.admin.navLabel}>
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = item.href === "/admin" ? pathname === "/admin" : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-10 items-center gap-2 rounded-[4px] border-s-2 px-3 text-[14px] font-bold tracking-[0.038em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon-ink ${
              active
                ? "border-carbon-ink bg-fog text-carbon-ink"
                : "border-transparent text-graphite hover:bg-fog hover:text-carbon-ink"
            }`}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import type { DashboardMetricAccent } from "@/components/admin/dashboard-metric-card";

const shortcutTones: Record<
  DashboardMetricAccent,
  { iconWrap: string; hover: string }
> = {
  blue: {
    iconWrap: "bg-category-blue/12 text-category-blue",
    hover: "hover:border-category-blue/40 hover:bg-category-blue/[0.04]",
  },
  teal: {
    iconWrap: "bg-category-teal/12 text-category-teal",
    hover: "hover:border-category-teal/40 hover:bg-category-teal/[0.04]",
  },
  amber: {
    iconWrap: "bg-category-amber/15 text-category-amber",
    hover: "hover:border-category-amber/45 hover:bg-category-amber/[0.05]",
  },
  violet: {
    iconWrap: "bg-category-violet/12 text-category-violet",
    hover: "hover:border-category-violet/40 hover:bg-category-violet/[0.04]",
  },
  ember: {
    iconWrap: "bg-retail-red/10 text-retail-red",
    hover: "hover:border-ember-red/40 hover:bg-retail-red/[0.04]",
  },
  navy: {
    iconWrap: "bg-primary/10 text-primary",
    hover: "hover:border-primary/40 hover:bg-primary/[0.04]",
  },
};

export type DashboardShortcut = {
  href: string;
  label: string;
  icon: LucideIcon;
  accent: DashboardMetricAccent;
};

export function DashboardShortcuts({ title, items }: { title: string; items: DashboardShortcut[] }) {
  return (
    <section aria-labelledby="admin-dashboard-shortcuts">
      <h2 id="admin-dashboard-shortcuts" className="mb-3 text-[14px] font-bold tracking-[0.038em] text-carbon-ink">
        {title}
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          const tone = shortcutTones[item.accent];
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className="block rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon-ink"
              >
                <Card
                  className={cn(
                    "h-full border-mist shadow-[0_4px_16px_rgb(26_33_30/0.05)] transition-colors",
                    tone.hover
                  )}
                >
                  <CardContent className="flex items-center gap-3 p-3 sm:p-4">
                    <span
                      className={cn("flex size-10 shrink-0 items-center justify-center rounded-[8px]", tone.iconWrap)}
                      aria-hidden="true"
                    >
                      <Icon className="size-[18px]" />
                    </span>
                    <span className="text-[13px] font-bold leading-snug text-carbon-ink sm:text-[14px]">{item.label}</span>
                  </CardContent>
                </Card>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
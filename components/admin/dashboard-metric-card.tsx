import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

const metricTones = {
  blue: {
    stripe: "bg-category-blue",
    iconWrap: "bg-category-blue/12 text-category-blue",
    hover: "hover:border-category-blue/35",
  },
  teal: {
    stripe: "bg-category-teal",
    iconWrap: "bg-category-teal/12 text-category-teal",
    hover: "hover:border-category-teal/35",
  },
  amber: {
    stripe: "bg-category-amber",
    iconWrap: "bg-category-amber/15 text-category-amber",
    hover: "hover:border-category-amber/40",
  },
  violet: {
    stripe: "bg-category-violet",
    iconWrap: "bg-category-violet/12 text-category-violet",
    hover: "hover:border-category-violet/35",
  },
  ember: {
    stripe: "bg-ember-red",
    iconWrap: "bg-retail-red/10 text-retail-red",
    hover: "hover:border-ember-red/35",
  },
  navy: {
    stripe: "bg-navy",
    iconWrap: "bg-primary/10 text-primary",
    hover: "hover:border-primary/35",
  },
} as const;

export type DashboardMetricAccent = keyof typeof metricTones;

export function DashboardMetricCard({
  label,
  value,
  hint,
  icon: Icon,
  accent,
  href,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  accent: DashboardMetricAccent;
  href?: string;
}) {
  const tone = metricTones[accent];
  const body = (
    <Card
      className={cn(
        "relative overflow-hidden border-mist shadow-[0_8px_24px_rgb(26_33_30/0.06)] transition-colors",
        tone.hover,
        href && "group"
      )}
    >
      <span className={cn("absolute inset-y-0 start-0 w-1", tone.stripe)} aria-hidden="true" />
      <CardContent className="p-4 ps-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold tracking-[0.02em] text-graphite">{label}</p>
            <p className="mt-1.5 text-[22px] font-bold leading-none tracking-[0.02em] text-carbon-ink">{value}</p>
            {hint ? <p className="mt-2 text-[12px] leading-snug text-graphite">{hint}</p> : null}
          </div>
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-[8px] transition-transform group-hover:scale-[1.03]",
              tone.iconWrap
            )}
          >
            <Icon className="size-5" aria-hidden="true" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon-ink">
        {body}
      </Link>
    );
  }

  return body;
}
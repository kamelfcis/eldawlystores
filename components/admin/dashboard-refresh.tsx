"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { useI18n } from "@/components/i18n/locale-provider";

export function DashboardRefresh({ intervalMs = 20_000 }: { intervalMs?: number }) {
  const router = useRouter();
  const { messages } = useI18n();
  const [updatedAt, setUpdatedAt] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      router.refresh();
      setUpdatedAt(Date.now());
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, router]);

  return (
    <div className="flex flex-wrap items-center gap-3 text-[13px] text-graphite">
      <p>{messages.admin.autoRefresh}</p>
      <button
        type="button"
        onClick={() => {
          router.refresh();
          setUpdatedAt(Date.now());
        }}
        className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-mist bg-paper-white px-3 font-bold text-carbon-ink hover:bg-fog"
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        {messages.admin.refresh}
      </button>
      <span className="sr-only">{updatedAt}</span>
    </div>
  );
}

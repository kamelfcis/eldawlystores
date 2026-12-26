"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { notify } from "@/lib/feedback/notify";
import { useI18n } from "@/components/i18n/locale-provider";

export function QueryNoticeToast() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { messages } = useI18n();
  useEffect(() => {
    const key = searchParams.get("notice");
    if (!key) return;
    const message = key === "product-deleted" ? messages.admin.productDeleted : null;
    if (message) notify.success(message);
    const next = new URLSearchParams(searchParams.toString());
    next.delete("notice");
    const query = next.toString();
    router.replace(query ? `${window.location.pathname}?${query}` : window.location.pathname, { scroll: false });
  }, [router, searchParams, messages.admin.productDeleted]);

  return null;
}

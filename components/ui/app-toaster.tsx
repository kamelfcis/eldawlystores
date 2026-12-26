"use client";

import { usePathname } from "next/navigation";
import { Toaster } from "sonner";
import { useI18n } from "@/components/i18n/locale-provider";

export function AppToaster() {
  const pathname = usePathname();
  const { dir, messages } = useI18n();
  const surface = pathname.startsWith("/admin") ? "admin" : "store";

  return (
    <div data-surface={surface}>
      <Toaster
        dir={dir}
        closeButton
        visibleToasts={3}
        position="top-center"
        offset={{ top: "calc(4rem + 8px)" }}
        containerAriaLabel={messages.common.notifications}
      />
    </div>
  );
}

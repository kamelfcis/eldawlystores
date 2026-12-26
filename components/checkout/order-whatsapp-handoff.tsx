"use client";

import { useEffect } from "react";

export function OrderWhatsAppHandoff({ href, orderNumber }: { href: string; orderNumber: string }) {
  useEffect(() => {
    const key = `doly-order-wa-${orderNumber}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Private mode can block storage; still try to open WhatsApp once.
    }
    window.open(href, "_blank", "noopener,noreferrer");
  }, [href, orderNumber]);

  return null;
}

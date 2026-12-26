"use client";

import { useDeferredBusy } from "./use-deferred-busy";
import { useI18n } from "@/components/i18n/locale-provider";

export function UploadProgress({
  active,
  loaded,
  total,
}: {
  active: boolean;
  loaded: number;
  total: number;
}) {
  const { messages } = useI18n();
  const show = useDeferredBusy(active);
  if (!show) return null;

  const known = total > 0;
  const ratio = known ? Math.min(1, Math.max(0, loaded / total)) : 0;
  const percent = Math.round(ratio * 100);

  return (
    <div className="space-y-1" aria-busy="true">
      <div
        className="h-0.5 overflow-hidden bg-mist"
        role={known ? "progressbar" : "status"}
        aria-valuemin={known ? 0 : undefined}
        aria-valuemax={known ? 100 : undefined}
        aria-valuenow={known ? percent : undefined}
        aria-label={known ? messages.loading.imageUploadProgress : messages.loading.uploading}
      >
        <div
          className={known ? "h-full bg-carbon-ink" : "h-full w-2/5 bg-carbon-ink motion-safe:animate-pulse"}
          style={known ? { width: `${percent}%` } : undefined}
        />
      </div>
      <p className="text-xs text-graphite" role="status">
        {known ? `${percent}%` : messages.loading.uploading}
      </p>
    </div>
  );
}

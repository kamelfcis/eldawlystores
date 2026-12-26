"use client";

import { useId, useState } from "react";
import { UploadProgress } from "@/components/loading/upload-progress";
import { useDeferredBusy } from "@/components/loading/use-deferred-busy";
import { uploadAdminFile } from "@/lib/loading/upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/components/i18n/locale-provider";
import { localizeAdminError } from "@/lib/i18n/admin-errors";

export interface GalleryDraft {
  key: string;
  id: string;
  url: string;
  sort_order: number;
  primary: boolean;
}

export function galleryFromImages(images: Array<{ id: string; url: string; sort_order: number }>): GalleryDraft[] {
  if (images.length === 0) {
    return [{ key: "new-0", id: "", url: "", sort_order: 0, primary: true }];
  }
  return images.map((image, index) => ({
    key: image.id || `saved-${index}`,
    id: image.id,
    url: image.url,
    sort_order: image.sort_order,
    primary: index === 0,
  }));
}

export function ProductGalleryField({ initial, r2Enabled }: { initial: GalleryDraft[]; r2Enabled: boolean }) {
  const { locale, messages } = useI18n();
  const [rows, setRows] = useState(initial);
  const [message, setMessage] = useState("");
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(0);
  const [total, setTotal] = useState(0);
  const uploadId = useId();
  const showUpload = useDeferredBusy(uploadingKey != null);

  function update(key: string, patch: Partial<GalleryDraft>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function markPrimary(key: string) {
    setRows((current) => current.map((row) => ({ ...row, primary: row.key === key })));
  }

  function remove(key: string) {
    setRows((current) => {
      const next = current.filter((row) => row.key !== key);
      if (next.length === 0) return [{ key: `new-${Date.now()}`, id: "", url: "", sort_order: 0, primary: true }];
      if (!next.some((row) => row.primary)) next[0] = { ...next[0], primary: true };
      return next;
    });
  }

  async function onFile(key: string, file: File | undefined) {
    if (!file || uploadingKey) return;
    setMessage("");
    setLoaded(0);
    setTotal(0);
    setUploadingKey(key);
    try {
      const result = await uploadAdminFile(file, "products", uploadId, (nextLoaded, nextTotal) => {
        setLoaded(nextLoaded);
        setTotal(nextTotal);
      });
      if (!result.ok) {
        setMessage(localizeAdminError(result.error, locale));
        return;
      }
      update(key, { url: result.publicUrl });
    } finally {
      setUploadingKey(null);
      setLoaded(0);
      setTotal(0);
    }
  }

  return (
    <fieldset className="space-y-4 rounded-[8px] border-2 border-ash-border bg-paper-white p-4 sm:col-span-2">
      <legend className="px-1 text-[14px] font-bold tracking-[0.038em] text-carbon-ink">{messages.admin.productImages}</legend>
      <p className="text-[14px] text-graphite">{messages.admin.galleryLead}</p>
      {!r2Enabled ? <p className="text-[14px] text-carbon-ink">{messages.admin.uploadDisabled}</p> : null}
      {message ? <p className="text-[14px] text-carbon-ink">{message}</p> : null}
      <UploadProgress active={uploadingKey != null} loaded={loaded} total={total} />
      <input type="hidden" name="images_json" value={JSON.stringify(rows)} />
      <ul className="space-y-3">
        {rows.map((row, index) => {
          const inputId = `${uploadId}-file-${row.key}`;
          return (
            <li key={row.key} className="grid gap-4 rounded-[8px] border border-mist bg-fog/30 p-4 sm:grid-cols-[96px_1fr]">
              <div className="h-24 w-24 overflow-hidden rounded-[8px] border border-mist bg-fog">
                {row.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={row.url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center px-2 text-center text-[12px] text-graphite">
                    {messages.admin.galleryNoPreview}
                  </div>
                )}
              </div>
              <div className="grid gap-3">
                <p className="text-[14px] font-bold text-carbon-ink">
                  {messages.admin.imageRowTitle} {index + 1}
                </p>
                {r2Enabled ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploadingKey === row.key}
                      aria-busy={uploadingKey === row.key}
                      onClick={() => document.getElementById(inputId)?.click()}
                    >
                      <span className="grid">
                        <span
                          className={
                            showUpload && uploadingKey === row.key ? "invisible col-start-1 row-start-1" : "col-start-1 row-start-1"
                          }
                        >
                          {messages.admin.chooseImage}
                        </span>
                        <span
                          className={
                            showUpload && uploadingKey === row.key ? "col-start-1 row-start-1" : "invisible col-start-1 row-start-1"
                          }
                          role="status"
                        >
                          {messages.admin.uploading}
                        </span>
                      </span>
                    </Button>
                    <input
                      id={inputId}
                      type="file"
                      accept="image/*"
                      disabled={uploadingKey === row.key}
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        void onFile(row.key, file);
                      }}
                    />
                    <Button type="button" variant="outline" size="sm" onClick={() => remove(row.key)}>
                      {messages.admin.delete}
                    </Button>
                  </div>
                ) : (
                  <Button type="button" variant="outline" size="sm" onClick={() => remove(row.key)}>
                    {messages.admin.delete}
                  </Button>
                )}
                <p className="text-[14px] text-graphite">{messages.admin.galleryHint}</p>
                <div className="grid gap-2 sm:grid-cols-[1fr_120px]">
                  <details className="rounded-[8px] border border-mist bg-paper-white px-3 py-2">
                    <summary className="cursor-pointer text-[14px] text-graphite">{messages.admin.optionalUrl}</summary>
                    <div className="pt-2">
                      <Input
                        value={row.url}
                        onChange={(event) => update(row.key, { url: event.target.value })}
                        placeholder={messages.admin.imageUrl}
                        aria-label={messages.admin.imageUrl}
                      />
                    </div>
                  </details>
                  <Input
                    type="number"
                    min={0}
                    step={1}
                    value={row.sort_order}
                    onChange={(event) => update(row.key, { sort_order: Number(event.target.value) })}
                    aria-label={messages.admin.imageOrder}
                  />
                </div>
                <label className="flex items-center gap-2 text-[14px]">
                  <input type="radio" checked={row.primary} onChange={() => markPrimary(row.key)} />
                  {messages.admin.primary}
                </label>
              </div>
            </li>
          );
        })}
      </ul>
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          setRows((current) => [
            ...current,
            { key: `new-${Date.now()}`, id: "", url: "", sort_order: current.length, primary: current.length === 0 },
          ])
        }
      >
        {messages.admin.addImage}
      </Button>
    </fieldset>
  );
}
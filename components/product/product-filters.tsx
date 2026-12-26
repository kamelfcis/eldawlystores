"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import type { Brand } from "@/lib/types/database";
import { BottomSheet, BottomSheetClose, BottomSheetContent, BottomSheetHandle } from "@/components/ui/bottom-sheet";
import { DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/i18n/locale-provider";

interface ProductFiltersProps {
  brands: Brand[];
  basePath?: string;
  currentSort?: string;
  currentBrand?: string;
  currentMin?: string;
  currentMax?: string;
  currentAvailability?: string;
  layout?: "bar" | "sidebar";
}

type DraftFilters = {
  sort: string;
  brand: string;
  availability: string;
  min: string;
  max: string;
};

function toDraft(props: {
  currentSort?: string;
  currentBrand?: string;
  currentMin?: string;
  currentMax?: string;
  currentAvailability?: string;
}): DraftFilters {
  return {
    sort: props.currentSort ?? "",
    brand: props.currentBrand ?? "",
    availability: props.currentAvailability ?? "",
    min: props.currentMin ?? "",
    max: props.currentMax ?? "",
  };
}

function FilterFields({
  brands,
  currentSort,
  currentBrand,
  currentMin,
  currentMax,
  currentAvailability,
  onChange,
}: {
  brands: Brand[];
  currentSort?: string;
  currentBrand?: string;
  currentMin?: string;
  currentMax?: string;
  currentAvailability?: string;
  onChange: (entries: Record<string, string>) => void;
}) {
  const { messages } = useI18n();
  const fieldClass = "h-9 w-full rounded-[4px] border border-ash-border bg-paper-white px-3 text-sm";

  return (
    <>
      <select
        value={currentSort ?? ""}
        onChange={(e) => onChange({ sort: e.target.value })}
        className={fieldClass}
        aria-label={messages.filters.sort}
      >
        <option value="">{messages.filters.defaultSort}</option>
        <option value="price_asc">{messages.filters.priceAsc}</option>
        <option value="price_desc">{messages.filters.priceDesc}</option>
        <option value="newest">{messages.filters.newest}</option>
        <option value="rating">{messages.filters.rating}</option>
      </select>

      <select
        value={currentBrand ?? ""}
        onChange={(e) => onChange({ brand: e.target.value })}
        className={fieldClass}
        aria-label={messages.filters.brand}
      >
        <option value="">{messages.filters.allBrands}</option>
        {brands.map((b) => (
          <option key={b.id} value={b.slug}>
            {b.name}
          </option>
        ))}
      </select>

      <select
        value={currentAvailability ?? ""}
        onChange={(e) => onChange({ availability: e.target.value })}
        className={fieldClass}
        aria-label={messages.filters.availability}
      >
        <option value="">{messages.filters.allAvailability}</option>
        <option value="in_stock">{messages.filters.inStockOnly}</option>
      </select>

      <form
        key={`${currentMin ?? ""}-${currentMax ?? ""}`}
        className="flex flex-wrap items-center gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          onChange({
            min: String(data.get("min") ?? "").trim(),
            max: String(data.get("max") ?? "").trim(),
          });
        }}
      >
        <input
          name="min"
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          defaultValue={currentMin ?? ""}
          placeholder={messages.filters.priceFrom}
          aria-label={messages.filters.priceFromEgp}
          className={`${fieldClass} sm:w-28`}
        />
        <input
          name="max"
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          defaultValue={currentMax ?? ""}
          placeholder={messages.filters.priceTo}
          aria-label={messages.filters.priceToEgp}
          className={`${fieldClass} sm:w-28`}
        />
        <button
          type="submit"
          className="h-9 rounded-[4px] border border-ash-border bg-paper-white px-3 text-sm font-bold"
        >
          {messages.filters.applyPrice}
        </button>
      </form>
    </>
  );
}

function MobileFilterSheet({
  open,
  onOpenChange,
  brands,
  currentSort,
  currentBrand,
  currentMin,
  currentMax,
  currentAvailability,
  onApply,
  onReset,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brands: Brand[];
  currentSort?: string;
  currentBrand?: string;
  currentMin?: string;
  currentMax?: string;
  currentAvailability?: string;
  onApply: (draft: DraftFilters) => void;
  onReset: () => void;
}) {
  const { messages } = useI18n();
  const [draft, setDraft] = useState<DraftFilters>(() =>
    toDraft({ currentSort, currentBrand, currentMin, currentMax, currentAvailability })
  );

  useEffect(() => {
    if (open) {
      setDraft(toDraft({ currentSort, currentBrand, currentMin, currentMax, currentAvailability }));
    }
  }, [open, currentSort, currentBrand, currentMin, currentMax, currentAvailability]);

  const sheetField =
    "h-11 w-full rounded-[6px] border border-ash-border bg-paper-white px-3 text-[15px] text-retail-ink";

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent
        className="flex max-h-[min(92dvh,780px)] flex-col md:hidden"
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <BottomSheetHandle />

        <div className="flex shrink-0 items-center gap-2 border-b border-mist px-4 pb-3 pt-1">
          <DialogTitle className="min-w-0 flex-1 text-[18px] font-bold tracking-tight text-retail-ink">
            {messages.filters.filterProducts}
          </DialogTitle>
          <BottomSheetClose
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-carbon-ink hover:bg-fog focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            aria-label={messages.common.close}
          >
            <X className="size-5" strokeWidth={1.5} />
          </BottomSheetClose>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-bold text-graphite">{messages.filters.sortBy}</span>
            <select
              value={draft.sort}
              onChange={(e) => setDraft((prev) => ({ ...prev, sort: e.target.value }))}
              className={sheetField}
              aria-label={messages.filters.sort}
            >
              <option value="">{messages.filters.defaultSort}</option>
              <option value="price_asc">{messages.filters.priceAsc}</option>
              <option value="price_desc">{messages.filters.priceDesc}</option>
              <option value="newest">{messages.filters.newest}</option>
              <option value="rating">{messages.filters.rating}</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-bold text-graphite">{messages.filters.brand}</span>
            <select
              value={draft.brand}
              onChange={(e) => setDraft((prev) => ({ ...prev, brand: e.target.value }))}
              className={sheetField}
              aria-label={messages.filters.brand}
            >
              <option value="">{messages.filters.allBrands}</option>
              {brands.map((b) => (
                <option key={b.id} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-bold text-graphite">{messages.filters.availability}</span>
            <select
              value={draft.availability}
              onChange={(e) => setDraft((prev) => ({ ...prev, availability: e.target.value }))}
              className={sheetField}
              aria-label={messages.filters.availability}
            >
              <option value="">{messages.filters.allAvailability}</option>
              <option value="in_stock">{messages.filters.inStockOnly}</option>
            </select>
          </label>

          <div className="space-y-1.5">
            <p className="text-[13px] font-bold text-graphite">
              {messages.filters.priceFrom} / {messages.filters.priceTo}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                value={draft.min}
                onChange={(e) => setDraft((prev) => ({ ...prev, min: e.target.value }))}
                placeholder={messages.filters.priceFrom}
                aria-label={messages.filters.priceFromEgp}
                className={sheetField}
              />
              <input
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                value={draft.max}
                onChange={(e) => setDraft((prev) => ({ ...prev, max: e.target.value }))}
                placeholder={messages.filters.priceTo}
                aria-label={messages.filters.priceToEgp}
                className={sheetField}
              />
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 shrink-0 border-t border-mist bg-paper-white/95 px-4 py-3 backdrop-blur-sm pb-[max(0.75rem,var(--safe-bottom))]">
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="outline" size="lg" className="rounded-[6px]" onClick={onReset}>
              {messages.catalog.clearFilters}
            </Button>
            <Button type="button" variant="default" size="lg" className="rounded-[6px]" onClick={() => onApply(draft)}>
              {messages.filters.apply}
            </Button>
          </div>
        </div>
      </BottomSheetContent>
    </BottomSheet>
  );
}

export function ProductFilters({
  brands,
  basePath = "/products",
  currentSort,
  currentBrand,
  currentMin,
  currentMax,
  currentAvailability,
  layout = "bar",
}: ProductFiltersProps) {
  const { messages } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);

  function updateParams(entries: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(entries)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page");
    router.push(`${basePath}?${params.toString()}`);
    setSheetOpen(false);
  }

  function applyDraft(draft: DraftFilters) {
    updateParams({
      sort: draft.sort,
      brand: draft.brand,
      availability: draft.availability,
      min: draft.min.trim(),
      max: draft.max.trim(),
    });
  }

  function resetFilters() {
    updateParams({
      brand: "",
      availability: "",
      min: "",
      max: "",
    });
  }

  const activeFilterCount = [currentBrand, currentMin, currentMax, currentAvailability].filter(Boolean).length;

  const mobileBarVisibility = layout === "sidebar" ? "lg:hidden" : "md:hidden";
  const desktopBarVisibility = layout === "sidebar" ? "hidden lg:flex lg:flex-col lg:gap-3" : "hidden flex-wrap items-center gap-3 md:flex";
  const stickyWrap =
    layout === "sidebar"
      ? "sticky top-16 z-30 -mx-4 border-b border-mist bg-retail-canvas/95 px-4 py-3 backdrop-blur-sm lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
      : "sticky top-16 z-30 -mx-4 border-b border-mist bg-retail-canvas/95 px-4 py-3 backdrop-blur-sm md:static md:mx-0 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none";

  return (
    <>
      <div className={stickyWrap}>
        <div className={`flex items-center gap-2 ${mobileBarVisibility}`}>
          <select
            value={currentSort ?? ""}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="h-9 min-w-0 flex-1 rounded-[4px] border border-ash-border bg-paper-white px-3 text-sm"
            aria-label={messages.filters.sortBy}
          >
            <option value="">{messages.filters.sort}</option>
            <option value="price_asc">{messages.filters.priceAscShort}</option>
            <option value="price_desc">{messages.filters.priceDescShort}</option>
            <option value="newest">{messages.filters.newest}</option>
            <option value="rating">{messages.filters.rating}</option>
          </select>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-[4px] border border-ash-border bg-paper-white px-3 text-sm font-bold"
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            {messages.filters.filters}
            {activeFilterCount > 0 ? (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-carbon-ink px-1 text-[10px] text-paper-white">
                {activeFilterCount}
              </span>
            ) : null}
          </button>
        </div>

        <div className={desktopBarVisibility}>
          {layout === "sidebar" ? (
            <p className="text-[14px] font-bold text-retail-ink">{messages.filters.sortBy}</p>
          ) : null}
          <FilterFields
            brands={brands}
            currentSort={currentSort}
            currentBrand={currentBrand}
            currentMin={currentMin}
            currentMax={currentMax}
            currentAvailability={currentAvailability}
            onChange={updateParams}
          />
        </div>
      </div>

      <MobileFilterSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        brands={brands}
        currentSort={currentSort}
        currentBrand={currentBrand}
        currentMin={currentMin}
        currentMax={currentMax}
        currentAvailability={currentAvailability}
        onApply={applyDraft}
        onReset={resetFilters}
      />
    </>
  );
}
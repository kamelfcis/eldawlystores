"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/components/i18n/locale-provider";

function readSearchFromLocation() {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get("search") ?? "";
}

export function MobileSearchBar() {
  const { messages } = useI18n();
  return (
    <form action="/products" method="get" className="relative">
      <Search className="pointer-events-none absolute top-1/2 start-4 h-4 w-4 -translate-y-1/2 text-retail-muted" />
      <Input
        name="search"
        type="search"
        placeholder={messages.search.placeholder}
        className="h-12 bg-ice pe-4 ps-12 text-base"
        enterKeyHint="search"
      />
    </form>
  );
}

export function DesktopSearchForm() {
  const { messages } = useI18n();
  const [value, setValue] = useState("");

  useEffect(() => {
    void Promise.resolve(readSearchFromLocation()).then(setValue);
  }, []);

  return (
    <form action="/products" method="get" className="mx-auto min-w-0 flex-1">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 start-4 h-4 w-4 -translate-y-1/2 text-retail-muted" />
        <Input
          name="search"
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={messages.search.placeholder}
          className="h-12 bg-ice pe-4 ps-12"
        />
        {value ? (
          <button
            type="button"
            aria-label={messages.common.clearSearch}
            className="absolute top-1/2 end-3 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-retail-muted hover:bg-ice-strong hover:text-retail-ink"
            onClick={() => setValue("")}
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        ) : null}
      </div>
    </form>
  );
}

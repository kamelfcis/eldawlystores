"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { User, Heart } from "lucide-react";
import { logout } from "@/lib/auth/actions";
import type { AccountMenu } from "@/lib/auth";
import type { Brand, Category } from "@/lib/types/database";
import { CategoryMegaMenu } from "@/components/layout/category-mega-menu";
import { MobileStoreDrawer } from "@/components/layout/mobile-store-drawer";
import { StoreLogo } from "@/components/layout/store-logo";
import { CartDrawerTrigger } from "@/components/cart/cart-drawer";
import { DesktopSearchForm, MobileSearchBar } from "@/components/layout/mobile-search-dialog";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { useI18n } from "@/components/i18n/locale-provider";

export function Header({
  categories,
  brandsByCategory,
  account,
  logoUrl,
}: {
  categories: Category[];
  brandsByCategory: Record<string, Brand[]>;
  account: AccountMenu | null;
  logoUrl: string;
}) {
  const { messages } = useI18n();

  return (
    <header className="border-b border-retail-line bg-paper-white">
      <div className="relative mx-auto flex h-16 w-full max-w-[1440px] items-center gap-3 px-4 sm:gap-4">
        <div className="relative z-10 shrink-0 lg:hidden">
          <MobileStoreDrawer account={account} categories={categories} brandsByCategory={brandsByCategory} />
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-0 flex h-16 items-center justify-center lg:hidden">
          <div className="pointer-events-auto max-w-[min(180px,42vw)]">
            <StoreLogo logoUrl={logoUrl} align="center" />
          </div>
        </div>

        <div className="hidden shrink-0 lg:block">
          <StoreLogo logoUrl={logoUrl} />
        </div>

        <div className="hidden lg:block">
          <CategoryMegaMenu categories={categories} />
        </div>

        <div className="hidden min-w-0 flex-1 lg:block">
          <DesktopSearchForm />
        </div>

        <div className="relative z-10 ms-auto flex items-center gap-1 lg:ms-0">
          <div className="flex items-center gap-1 lg:hidden">
            <Link
              href="/wishlist"
              className="inline-flex size-11 items-center justify-center rounded-full text-retail-ink hover:bg-ice-strong"
              aria-label={messages.nav.wishlist}
            >
              <Heart className="h-5 w-5" strokeWidth={1.75} />
            </Link>
            <CartDrawerTrigger className="relative inline-flex h-10 items-center gap-2 rounded-full bg-primary px-3.5 text-paper-white shadow-sm hover:bg-navy" />
          </div>
          <div className="hidden items-center gap-1 lg:flex">
            <LanguageSwitcher compact />
            <ThemeToggle />
            {account ? <AccountMenuButton account={account} /> : null}
            <Link href="/wishlist" className="relative inline-flex size-11 items-center justify-center rounded-full text-retail-ink hover:bg-ice-strong" aria-label={messages.nav.wishlist}>
              <Heart className="h-5 w-5" strokeWidth={1.75} />
            </Link>
            <CartDrawerTrigger />
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-3 lg:hidden">
        <MobileSearchBar />
      </div>
    </header>
  );
}

function AccountMenuButton({ account }: { account: AccountMenu }) {
  const { messages } = useI18n();
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const pinned = useRef(false);
  const pointerDown = useRef(false);
  const openedByHoverAt = useRef(0);
  const [open, setOpen] = useState(false);
  const [hoverCapable, setHoverCapable] = useState(false);
  const title = account.name?.trim() || account.email;
  const showEmail = Boolean(account.name?.trim());

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const apply = () => setHoverCapable(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        pinned.current = false;
        setOpen(false);
      }
    }
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        pinned.current = false;
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  function closeMenu() {
    pinned.current = false;
    setOpen(false);
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => {
        if (!hoverCapable) return;
        openedByHoverAt.current = Date.now();
        setOpen(true);
      }}
      onMouseLeave={() => {
        if (hoverCapable && !pinned.current) setOpen(false);
      }}
      onPointerDown={() => {
        pointerDown.current = true;
      }}
      onPointerUp={() => {
        pointerDown.current = false;
      }}
      onFocus={() => {
        if (!pointerDown.current) setOpen(true);
      }}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node)) closeMenu();
      }}
    >
      <button
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-full text-retail-ink hover:bg-ice-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        aria-label={messages.nav.account}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          const justOpenedByHover = Date.now() - openedByHoverAt.current < 500;
          setOpen((current) => {
            if (justOpenedByHover && current) {
              pinned.current = true;
              return true;
            }
            const next = !current;
            pinned.current = next;
            return next;
          });
        }}
      >
        <User className="h-5 w-5" strokeWidth={1.75} />
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={messages.nav.account}
          className="absolute end-0 top-full z-50 mt-1 w-56 rounded-[16px] border border-retail-line bg-paper-white p-2 shadow-[0_8px_24px_rgb(29_29_31/0.08)]"
        >
          <div className="border-b border-retail-line px-2 py-2">
            <p className="text-[14px] font-bold text-retail-ink">{title}</p>
            {showEmail ? <p className="mt-1 text-[14px] text-retail-muted">{account.email}</p> : null}
          </div>
          <div className="mt-1 flex flex-col">
            <Link
              href="/account"
              role="menuitem"
              className="rounded-[12px] px-2 py-2 text-[14px] font-bold text-retail-ink hover:bg-fog"
              onClick={closeMenu}
            >
              {messages.nav.account}
            </Link>
            <Link
              href="/account/profile"
              role="menuitem"
              className="rounded-[12px] px-2 py-2 text-[14px] font-bold text-retail-ink hover:bg-fog"
              onClick={closeMenu}
            >
              {messages.nav.settings}
            </Link>
            {account.isAdmin ? (
              <Link
                href="/admin"
                role="menuitem"
                className="rounded-[12px] px-2 py-2 text-[14px] font-bold text-retail-ink hover:bg-fog"
                onClick={closeMenu}
              >
                {messages.nav.admin}
              </Link>
            ) : null}
            <form action={logout}>
              <button
                type="submit"
                role="menuitem"
                className="w-full rounded-[12px] px-2 py-2 text-start text-[14px] font-bold text-retail-ink hover:bg-fog"
              >
                {messages.nav.logout}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

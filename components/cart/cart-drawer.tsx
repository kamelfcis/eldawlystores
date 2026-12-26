"use client";

import { createContext, useCallback, useContext, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { useI18n } from "@/components/i18n/locale-provider";
import { cartItemName } from "@/lib/catalog/locale";

const CART_SHEET_CLASS =
  "store-drawer-sheet inset-y-0 start-0 end-auto top-0 left-auto h-dvh max-h-none w-[min(360px,88vw)] max-w-none translate-x-0 translate-y-0 overflow-hidden rounded-none border-0 border-e border-mist bg-paper-white p-0 sm:rounded-none";

function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

type CartDrawerContextValue = {
  openCart: () => void;
  closeCart: () => void;
};

const CartDrawerContext = createContext<CartDrawerContextValue | null>(null);

function useCartDrawer() {
  const ctx = useContext(CartDrawerContext);
  if (!ctx) throw new Error("useCartDrawer must be used within CartDrawerProvider");
  return ctx;
}

export function CartDrawerProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const openCart = useCallback(() => setOpen(true), []);
  const closeCart = useCallback(() => setOpen(false), []);

  return (
    <CartDrawerContext.Provider value={{ openCart, closeCart }}>
      {children}
      <CartDrawer open={open} onOpenChange={setOpen} />
    </CartDrawerContext.Provider>
  );
}

export function CartDrawerTrigger({
  className,
  menuItem = false,
  onOpen,
}: {
  className?: string;
  menuItem?: boolean;
  onOpen?: () => void;
}) {
  const { itemCount } = useCart();
  const { messages } = useI18n();
  const { openCart } = useCartDrawer();
  const mounted = useMounted();

  const defaultClass =
    "relative inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-[14px] font-medium text-paper-white shadow-sm hover:bg-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30";

  return (
    <button
      type="button"
      className={className ?? defaultClass}
      aria-label={messages.nav.cart}
      onClick={() => {
        openCart();
        onOpen?.();
      }}
    >
      <ShoppingCart className="h-5 w-5 shrink-0" strokeWidth={1.75} />
      {menuItem ? <span>{messages.nav.cart}</span> : <span className="hidden sm:inline">{messages.nav.cart}</span>}
      {mounted && itemCount > 0 ? (
        <span className="absolute -top-1 -start-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-retail-red px-1 text-[10px] text-paper-white">
          {itemCount}
        </span>
      ) : null}
    </button>
  );
}

export function CartDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { cart, ready, totalPiasters, updateQuantity, removeItem } = useCart();
  const { locale, messages, money } = useI18n();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={CART_SHEET_CLASS} aria-describedby={undefined}>
        <div className="flex h-full min-h-0 flex-col">
          <DialogHeader className="border-b border-mist px-4 py-4 text-start">
            <DialogTitle>{messages.cart.title}</DialogTitle>
          </DialogHeader>

          {!ready ? (
            <div className="flex flex-1 items-center justify-center px-4 py-12 text-center">
              <p className="text-sm text-graphite" role="status">
                {messages.cart.loading}
              </p>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center">
              <p className="text-graphite">{messages.cart.empty}</p>
              <Button asChild variant="outline" onClick={() => onOpenChange(false)}>
                <Link href="/products">{messages.cart.shopNow}</Link>
              </Button>
            </div>
          ) : (
            <>
              <ul className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {cart.items.map((item) => (
                  <li key={item.variantId} className="flex gap-3 border-b border-mist pb-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[4px] bg-fog">
                      <Image src={item.imageUrl} alt={cartItemName(item, locale)} fill className="object-contain p-1" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <Link
                        href={`/products/${item.productSlug}`}
                        className="line-clamp-2 text-[14px] font-medium hover:underline"
                        onClick={() => onOpenChange(false)}
                      >
                        {cartItemName(item, locale)}
                      </Link>
                      <p className="text-[14px] font-semibold text-retail-red">{money(item.unitPricePiasters)}</p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-[4px] border border-mist hover:bg-fog"
                          aria-label={messages.cart.decrease}
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-[14px]">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="flex h-7 w-7 items-center justify-center rounded-[4px] border border-mist hover:bg-fog disabled:opacity-40"
                          aria-label={messages.cart.increase}
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          className="ms-auto text-[12px] text-graphite hover:text-carbon-ink hover:underline"
                        >
                          {messages.cart.remove}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="space-y-3 border-t border-mist px-4 py-4">
                <div className="flex justify-between text-[16px] font-bold">
                  <span>{messages.cart.total}</span>
                  <span>{money(totalPiasters)}</span>
                </div>
                <Button asChild className="w-full" size="lg" onClick={() => onOpenChange(false)}>
                  <Link href="/checkout">{messages.cart.checkoutGuest}</Link>
                </Button>
                <Button asChild variant="outline" className="w-full" onClick={() => onOpenChange(false)}>
                  <Link href="/cart">{messages.cart.viewCart}</Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
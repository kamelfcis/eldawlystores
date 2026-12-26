"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Cart } from "@/lib/cart/types";
import {
  getCartScopeId,
  addToCart as addItem,
  updateCartItemQuantity,
  removeFromCart,
  clearCart,
  getCartItemCount,
  getCartTotal,
  saveCart,
} from "@/lib/cart/store";
import type { CartItem } from "@/lib/cart/types";
import { useCartQuery } from "@/hooks/use-cart-query";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

interface CartContextValue {
  cart: Cart;
  ready: boolean;
  itemCount: number;
  totalPiasters: number;
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const emptyCart = (): Cart => ({ items: [], updatedAt: new Date().toISOString() });

async function resolveCartScopeId(): Promise<string> {
  const sessionId = getCartScopeId();
  if (!isSupabaseConfigured()) return sessionId;
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getSession();
    return data.session?.user.id || sessionId;
  } catch {
    return sessionId;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [scopeId, setScopeId] = useState<string | null>(null);

  useEffect(() => {
    const guestId = getCartScopeId();
    let active = true;
    void Promise.resolve(guestId).then((id) => {
      if (active && id) setScopeId((current) => current ?? id);
    });
    void resolveCartScopeId().then((id) => {
      if (active && id) setScopeId(id);
    });
    return () => {
      active = false;
    };
  }, []);

  const { data } = useCartQuery(scopeId);
  const cart = data ?? emptyCart();

  const write = useCallback(
    (next: Cart) => {
      if (!scopeId) return;
      queryClient.setQueryData(["cart", scopeId], next);
    },
    [queryClient, scopeId]
  );

  useEffect(() => {
    if (!scopeId || !data?.items.length || !isSupabaseConfigured()) return;
    const missing = data.items.filter((item) => !item.productNameEn?.trim());
    if (missing.length === 0) return;
    let active = true;
    const supabase = createClient();
    void supabase
      .from("products")
      .select("id, name_ar, name_en")
      .in(
        "id",
        missing.map((item) => item.productId)
      )
      .then(({ data: products }) => {
        if (!active || !products?.length) return;
        const byId = new Map(products.map((product) => [product.id, product]));
        const next: Cart = {
          ...data,
          items: data.items.map((item) => {
            const product = byId.get(item.productId);
            if (!product) return item;
            return {
              ...item,
              productName: product.name_ar || item.productName,
              productNameEn: product.name_en ?? item.productNameEn,
            };
          }),
        };
        saveCart(next);
        write(next);
      });
    return () => {
      active = false;
    };
  }, [data, scopeId, write]);

  const value: CartContextValue = {
    cart: scopeId ? cart : emptyCart(),
    ready: Boolean(scopeId),
    itemCount: scopeId && data ? getCartItemCount(data) : 0,
    totalPiasters: scopeId && data ? getCartTotal(data) : 0,
    addToCart: (item, qty) => write(addItem(item, qty)),
    updateQuantity: (variantId, qty) => write(updateCartItemQuantity(variantId, qty)),
    removeItem: (variantId) => write(removeFromCart(variantId)),
    clear: () => write(clearCart()),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

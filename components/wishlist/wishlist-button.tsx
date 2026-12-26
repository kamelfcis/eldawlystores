"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { notify } from "@/lib/feedback/notify";
import { hapticTap } from "@/lib/haptics";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/components/i18n/locale-provider";

export function WishlistButton({
  productId,
  className,
}: {
  productId: string;
  className?: string;
}) {
  const { has, toggle } = useWishlist();
  const { messages } = useI18n();
  const saved = has(productId);

  return (
    <button
      type="button"
      aria-label={saved ? messages.product.wishlistRemove : messages.product.wishlistAdd}
      aria-pressed={saved}
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-retail-line bg-paper-white text-retail-ink transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-retail-ink",
        className
      )}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        hapticTap();
        notify.success(saved ? messages.product.wishlistRemoved : messages.product.wishlistAdded);
        toggle(productId);
      }}
    >
      <Heart
        className="h-5 w-5"
        strokeWidth={1.5}
        fill={saved ? "currentColor" : "none"}
        aria-hidden
      />
    </button>
  );
}

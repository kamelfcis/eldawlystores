import { WishlistView } from "@/components/wishlist/wishlist-view";

import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.catalog.wishlist };
}

export default function WishlistPage() {
  return <WishlistView />;
}

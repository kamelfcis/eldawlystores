import type { Messages } from "@/lib/i18n/messages";

export type StorefrontAccountLink = { href: string; label: string };

export function guestAccountLinks(messages: Messages): StorefrontAccountLink[] {
  return [{ href: "/wishlist", label: messages.nav.wishlist }];
}

export function signedInAccountLinks(isAdmin: boolean, messages: Messages): StorefrontAccountLink[] {
  const links: StorefrontAccountLink[] = [
    { href: "/account", label: messages.nav.account },
    { href: "/account/orders", label: messages.nav.orders },
    { href: "/account/profile", label: messages.nav.profile },
    { href: "/account/addresses", label: messages.nav.addresses },
    { href: "/wishlist", label: messages.nav.wishlist },
  ];
  if (isAdmin) links.push({ href: "/admin", label: messages.nav.admin });
  return links;
}

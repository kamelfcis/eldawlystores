import type { Messages } from "@/lib/i18n/messages";

export type StorefrontAccountLink = { href: string; label: string };

export function guestAccountLinks(_messages: Messages): StorefrontAccountLink[] {
  return [];
}

export function signedInAccountLinks(isAdmin: boolean, messages: Messages): StorefrontAccountLink[] {
  const links: StorefrontAccountLink[] = [
    { href: "/account", label: messages.nav.account },
    { href: "/account/orders", label: messages.nav.orders },
    { href: "/account/profile", label: messages.nav.profile },
    { href: "/account/addresses", label: messages.nav.addresses },
  ];
  if (isAdmin) links.push({ href: "/admin", label: messages.nav.admin });
  return links;
}

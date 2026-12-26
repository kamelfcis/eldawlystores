import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.account.addressesTitle };
}

export default function AddressesLayout({ children }: { children: React.ReactNode }) {
  return children;
}

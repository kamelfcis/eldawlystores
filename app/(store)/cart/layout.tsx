import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.cart.title };
}

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}

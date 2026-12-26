import { getStoreWhatsapp } from "@/lib/store-settings";
import { WhatsAppFloater } from "@/components/layout/whatsapp-floater";

export async function WhatsAppFloaterLoader() {
  const phone = await getStoreWhatsapp();
  return <WhatsAppFloater phone={phone} />;
}
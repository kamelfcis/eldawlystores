import { CompareView } from "@/components/compare/compare-view";

import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.catalog.compare };
}

interface ComparePageProps {
  searchParams: Promise<{ ids?: string }>;
}

function parseIds(raw: string | undefined): string[] {
  if (!raw?.trim()) return [];
  return [...new Set(raw.split(",").map((id) => id.trim()).filter(Boolean))].slice(0, 3);
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const params = await searchParams;
  const initialIdsFromUrl = parseIds(params.ids);

  return <CompareView initialIdsFromUrl={initialIdsFromUrl} />;
}

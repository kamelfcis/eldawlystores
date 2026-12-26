"use client";

import dynamic from "next/dynamic";

const CompareTray = dynamic(
  () => import("@/components/compare/compare-tray").then((mod) => ({ default: mod.CompareTray })),
  { ssr: false }
);

const StorePwa = dynamic(
  () => import("@/components/pwa/store-pwa").then((mod) => ({ default: mod.StorePwa })),
  { ssr: false }
);

export function StoreDeferredChrome() {
  return (
    <>
      <CompareTray />
      <StorePwa />
    </>
  );
}
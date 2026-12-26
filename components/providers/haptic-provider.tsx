"use client";

import { useEffect } from "react";
import { attachGlobalClickHaptics } from "@/lib/haptics";

export function HapticProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => attachGlobalClickHaptics(), []);
  return children;
}
"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils/cn";

export const BottomSheet = DialogPrimitive.Root;
export const BottomSheetClose = DialogPrimitive.Close;
export const BottomSheetTrigger = DialogPrimitive.Trigger;

export function BottomSheetContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-carbon-ink/45 backdrop-blur-[2px]" />
      <DialogPrimitive.Content
        className={cn(
          "filter-bottom-sheet fixed inset-x-0 bottom-0 top-auto left-0 right-0 z-50 flex h-auto w-full max-w-none translate-x-0 translate-y-0 flex-col rounded-t-[20px] border-0 bg-paper-white shadow-[0_-16px_48px_rgba(17,17,17,0.16)] outline-none sm:rounded-t-[24px]",
          className
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function BottomSheetHandle({ className }: { className?: string }) {
  return (
    <div className={cn("flex shrink-0 justify-center pb-1 pt-3", className)} aria-hidden>
      <span className="h-1 w-10 rounded-full bg-mist" />
    </div>
  );
}
import * as React from "react";
import { cn } from "@/lib/utils/cn";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, ...props }, ref) => (
  <input
    type={type}
    className={cn(
      "flex h-11 w-full rounded-full border border-retail-line bg-ice px-4 py-2 text-base text-retail-ink placeholder:text-retail-muted focus-visible:border-primary focus-visible:bg-paper-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50 sm:text-[14px]",
      className
    )}
    ref={ref}
    {...props}
  />
));
Input.displayName = "Input";

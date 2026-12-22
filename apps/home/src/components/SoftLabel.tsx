import type { ReactNode } from "react";
import { cn } from "../lib/utils";
import { tw } from "../lib/tw";

export function SoftLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn(tw.label, className)}>
      {children}
    </span>
  );
}

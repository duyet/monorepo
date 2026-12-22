import { cn } from "@duyet/libs/utils";
import type { ReactNode } from "react";
import { tw } from "./tw";

/** Page grid: a narrow rail on the left, the content on the right. */
export function Split({
  rail,
  sticky = false,
  className,
  children,
}: {
  rail: ReactNode;
  /** Keep the rail in view while the content scrolls. */
  sticky?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        tw.wrap,
        "grid items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,17.5rem)_minmax(0,1fr)]",
        className
      )}
    >
      <div
        className={cn(
          "min-w-0",
          sticky && "lg:sticky lg:top-[calc(var(--rd-nav-h)+2.5rem)]"
        )}
      >
        {rail}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

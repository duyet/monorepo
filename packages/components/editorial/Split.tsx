import { cn } from "@duyet/libs/utils";
import type { ReactNode } from "react";
import { tw } from "./tw";

/** One block of the page column: a heading, then its content below. */
export function Split({
  rail,
  className,
  children,
}: {
  rail: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn(tw.wrap, "grid grid-cols-[minmax(0,1fr)]", className)}>
      <div className="min-w-0">{rail}</div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

import { tw } from "@duyet/components/editorial/tw";
import { cn } from "@duyet/libs/utils";
import type { JSX, ReactNode } from "react";

interface InsightsPageHeaderProps {
  title: string;
  description: string;
  badge?: string;
}

interface InsightsSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

interface InsightsNoticeProps {
  title: string;
  body: string;
  tone?: "warning" | "error";
}

export function InsightsPageHeader({
  title,
  description,
  badge,
}: InsightsPageHeaderProps): JSX.Element {
  return (
    <header className="mb-8">
      {badge ? <p className={tw.eyebrow}>{badge}</p> : null}
      <h1 className={tw.pageTitle}>{title}</h1>
      <p className={tw.lead}>{description}</p>
    </header>
  );
}

export function InsightsSection({
  title,
  description,
  children,
  className,
}: InsightsSectionProps): JSX.Element {
  return (
    <section className={cn("pt-10", className)}>
      <div className="mb-4 flex flex-col gap-0.5">
        <p className="m-0 text-[0.9375rem] font-medium">{title}</p>
        {description ? (
          <p className="m-0 text-[0.8125rem] text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function InsightsNotice({
  title,
  body,
  tone = "warning",
}: InsightsNoticeProps): JSX.Element {
  return (
    <div className="flex flex-col gap-1 bg-card p-[18px]">
      <p
        className={cn(
          "m-0 text-[0.8125rem]",
          tone === "error" ? "text-destructive" : "text-muted-foreground"
        )}
      >
        {tone === "error" ? "Error" : "Notice"}
      </p>
      <h2 className="m-0 text-[0.9375rem] font-medium">{title}</h2>
      <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
        {body}
      </p>
    </div>
  );
}

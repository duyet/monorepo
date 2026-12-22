import { cn } from "@duyet/libs/utils";
import type { MDXComponents } from "mdx/types";
import { TABLE_CLASS } from "@/lib/post-media";
import { AnnotatedDiff, SideBySideDiff } from "./blog/AnnotatedDiff";
import { Callout } from "./blog/Callout";
import { CardGrid } from "./blog/CardGrid";
import { ChartGrid, StatGrid } from "./blog/ChartGrid";
import {
  ClaudeCard,
  ClaudeCardGrid,
  ClaudeCardNested,
} from "./blog/ClaudeCard";
import { Collapsible } from "./blog/Collapsible";
import { ComparisonList } from "./blog/ComparisonList";
import { ColorPalette, DesignSwatches } from "./blog/DesignSwatches";
import { InfoBox } from "./blog/InfoBox";
import { LazyCodeBlock } from "./blog/LazyCodeBlock";
import { InlineNote, MarginBlock, MarginNote } from "./blog/MarginNotes";
import { Mermaid } from "./blog/Mermaid";
// Import components directly for RSC compatibility
import { PricingTable } from "./blog/PricingTable";
import { Step, Steps } from "./blog/Steps";
import { StepsList } from "./blog/StepsList";
import { Tabs } from "./blog/Tabs";
import { StatusBadge, Timeline } from "./blog/Timeline";
import { Tweet, XPost } from "./blog/XPost";

// Custom Image component for MDX.
//
// Images can be wider than the text by default. Width is tuned
// per-image through the markdown title — the quoted string after the URL:
// `![alt](/img.png "narrow")`.
//   (no title)         → up to the wide measure (default)
//   "narrow" / "text"  → stay in the body-text column
//   "wide"             → capped at 900px, centered
//   a number (px)      → capped at that width, centered (e.g. "640")
function Image({
  src,
  alt,
  title,
  ...props
}: {
  src?: string;
  alt?: string;
  title?: string;
  [key: string]: unknown;
}) {
  // Handle Obsidian-style image references
  const imageSrc = src?.startsWith("[[")
    ? `/attachments/${src.replace(/^\[\[|\]\]$/g, "")}`
    : src;

  // Interpret the title as a width directive; default is the wide measure.
  const directive = title?.trim().toLowerCase();
  const inColumn =
    directive === "narrow" || directive === "text" || directive === "inline";
  const customPx =
    directive && /^\d+$/.test(directive) ? Number(directive) : undefined;
  const capPx = directive === "wide" ? 900 : customPx;

  return (
    <span
      className={cn("block my-2", !inColumn && "full-bleed")}
      style={
        capPx ? { maxWidth: `${capPx}px`, marginInline: "auto" } : undefined
      }
    >
      <img
        src={imageSrc || ""}
        alt={alt || ""}
        className="rounded-xl max-w-full"
        loading="lazy"
        {...props}
      />
    </span>
  );
}

// MDX component mapping
export const mdxComponents: MDXComponents = {
  PricingTable,
  InfoBox,
  CardGrid,
  Tabs,
  StepsList,
  ComparisonList,
  Steps,
  Step,
  ClaudeCard,
  ClaudeCardGrid,
  ClaudeCardNested,
  Mermaid,
  Collapsible,
  DesignSwatches,
  ColorPalette,
  MarginNote,
  MarginBlock,
  InlineNote,
  Timeline,
  StatusBadge,
  AnnotatedDiff,
  SideBySideDiff,
  Callout,
  ChartGrid,
  StatGrid,
  XPost,
  Tweet,
  pre: LazyCodeBlock,
  Image,
  img: Image,
  table: (props) => (
    <div className={TABLE_CLASS}>
      <table {...props} />
    </div>
  ),
};

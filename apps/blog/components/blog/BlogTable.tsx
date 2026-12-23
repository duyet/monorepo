import { cn } from "@duyet/libs/utils";
import { type ComponentProps, isValidElement, type ReactNode } from "react";

/** A cell that reads as a number, a percentage, an Elo or a currency value. */
const NUMERIC = /^[\s$€£¥]?[-–−]?[\d][\d.,\s]*%?$/;

function textOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") {
    return "";
  }
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement(node)) {
    return textOf((node.props as { children?: ReactNode }).children);
  }
  return "";
}

/** Every row in the table, each as its list of cell contents. */
function rowsOf(node: ReactNode, rows: ReactNode[][] = []): ReactNode[][] {
  if (Array.isArray(node)) {
    for (const child of node) rowsOf(child, rows);
    return rows;
  }
  if (!isValidElement(node)) return rows;
  const children = (node.props as { children?: ReactNode }).children;
  if (node.type === "tr") {
    const cells: ReactNode[] = [];
    const walk = (child: ReactNode) => {
      if (Array.isArray(child)) {
        child.forEach(walk);
        return;
      }
      if (!isValidElement(child)) return;
      const cell = (child.props as { children?: ReactNode }).children;
      if (child.type === "td" || child.type === "th") cells.push(cell);
      else walk(cell);
    };
    walk(children);
    rows.push(cells);
  } else {
    rowsOf(children, rows);
  }
  return rows;
}

/**
 * A table that is mostly numbers (benchmarks, prices, counts) reads better as
 * a matrix: aligned figures and a highlighted row label. A table of prose
 * keeps the quiet editorial rules.
 */
function isMatrix(children: ReactNode): boolean {
  const rows = rowsOf(children).slice(1);
  const cells = rows
    .flatMap((row) => row.slice(1))
    .map((cell) => textOf(cell).trim())
    .filter(Boolean);
  if (cells.length < 4) return false;
  return (
    cells.filter((cell) => NUMERIC.test(cell)).length / cells.length >= 0.5
  );
}

export function BlogTable({ children, ...props }: ComponentProps<"table">) {
  const matrix = isMatrix(children);
  return (
    <div className={cn("post-table", matrix && "post-table--matrix")}>
      <table {...props}>{children}</table>
    </div>
  );
}

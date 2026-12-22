export interface ComparisonItem {
  id: string;
  label: string;
  value: string;
  highlight?: boolean;
}

export interface ComparisonListProps {
  title?: string;
  description?: string;
  items: ComparisonItem[];
  className?: string;
}

/**
 * ComparisonList - Side-by-side item comparison
 * Claude-style minimal design with left border
 */
export function ComparisonList({
  title,
  description,
  items,
  className = "",
}: ComparisonListProps) {
  if (!items || items.length === 0) {
    return (
      <div
        className={`text-base text-muted-foreground ${className}`}
      >
        No items to compare
      </div>
    );
  }

  return (
    <div
      className={`space-y-4 border-l-2 border-border pl-4 py-3 ${className}`}
    >
      {title && (
        <div className="space-y-1">
          <h2 className="text-lg font-medium text-foreground">
            {title}
          </h2>
          {description && (
            <p className="text-base text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      )}

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex gap-4 ${item.highlight ? "bg-muted p-2" : ""}`}
          >
            <span className="text-muted-foreground font-medium flex-shrink-0 text-sm">
              {item.label}:
            </span>
            <span
              className={`text-base ${
                item.highlight
                  ? "font-medium text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ComparisonList;

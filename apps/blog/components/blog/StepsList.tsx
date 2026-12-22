"use client";

import { useState } from "react";

export interface Step {
  id: string;
  title: string;
  description: string;
  details?: React.ReactNode;
}

export interface StepsListProps {
  steps: Step[];
  title?: string;
  expandable?: boolean;
  className?: string;
}

/**
 * StepsList - Numbered steps with expandable details
 * Claude-style minimal design with left border
 */
export function StepsList({
  steps,
  title,
  expandable = true,
  className = "",
}: StepsListProps) {
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  if (!steps || steps.length === 0) {
    return (
      <div
        className={`text-base text-muted-foreground ${className}`}
      >
        No steps available
      </div>
    );
  }

  return (
    <div
      className={`space-y-4 border-l-2 border-border pl-4 py-3 ${className}`}
    >
      {title && (
        <h2 className="text-lg font-medium text-foreground">
          {title}
        </h2>
      )}

      <div className="space-y-3">
        {steps.map((step, idx) => (
          <div key={step.id}>
            <button
              onClick={() =>
                expandable &&
                setExpandedStep(expandedStep === step.id ? null : step.id)
              }
              className="w-full text-left flex gap-3 hover:text-foreground transition-colors"
            >
              <span className="font-medium text-muted-foreground flex-shrink-0 w-6">
                {idx + 1}.
              </span>
              <div className="flex-1">
                <h3 className="font-medium text-foreground text-base">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm mt-0.5">
                  {step.description}
                </p>
              </div>
              {expandable && step.details && (
                <span className="text-muted-foreground text-sm flex-shrink-0">
                  {expandedStep === step.id ? "−" : "+"}
                </span>
              )}
            </button>

            {expandable && expandedStep === step.id && step.details && (
              <div className="mt-2 ml-9 p-3 border-t border-border">
                <div className="text-sm text-muted-foreground">
                  {step.details}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default StepsList;

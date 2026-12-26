import { useEffect, useRef, useState } from "react";

/**
 * The lines in Figure 4 that lead back to the issues. Their ends move with the
 * layout, so they are drawn from where the boxes are.
 */
export default function FlowLoop() {
  const svg = useRef<SVGSVGElement>(null);
  const [paths, setPaths] = useState<string[]>([]);

  useEffect(() => {
    const diagram = svg.current?.closest<HTMLElement>(".ar26d");
    const issues = diagram?.querySelector<HTMLElement>(".is-issues");
    const smoke = diagram?.querySelector<HTMLElement>(".is-smoke");
    const runtime = diagram?.querySelector<HTMLElement>(".is-runtime");
    if (!diagram || !issues || !smoke || !runtime) return;

    function draw() {
      if (!svg.current || !issues || !smoke || !runtime) return;
      const origin = svg.current.getBoundingClientRect();
      const x = (value: number) => value - origin.left;
      const y = (value: number) => value - origin.top;
      const to = issues.getBoundingClientRect();
      const test = smoke.getBoundingClientRect();
      const tracker = runtime.getBoundingClientRect();
      const midX = x(to.left + to.width / 2);
      const midY = y(to.top + to.height / 2);
      const stacked = test.top > to.bottom && test.left < to.right;
      // The tracker's line runs outside the smoke test's, so they never cross.
      setPaths(
        stacked
          ? // Phones: out to the left, up, and back in.
            [
              `M ${x(test.left)} ${y(test.top + test.height / 2)} H ${x(test.left) - 8} V ${midY + 12} H ${x(to.left)}`,
              `M ${x(tracker.left)} ${y(tracker.top + tracker.height / 2)} H ${x(tracker.left) - 20} V ${midY - 12} H ${x(to.left)}`,
            ]
          : // Wide: up past the empty column, across the top, and down.
            [
              `M ${x(test.left + test.width / 2)} ${y(test.top)} V -8 H ${midX + 16} V ${y(to.top)}`,
              `M ${x(tracker.right)} ${y(tracker.top + tracker.height / 2)} h 10 V -20 H ${midX - 16} V ${y(to.top)}`,
            ]
      );
    }

    const observer = new ResizeObserver(draw);
    observer.observe(diagram);
    return () => observer.disconnect();
  }, []);

  return (
    <svg ref={svg} width="100%" height="100%" aria-hidden="true">
      <defs>
        <marker
          id="ar26d-loop-head"
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="8"
          markerHeight="8"
          orient="auto"
        >
          <path d="M1 1 L7 4 L1 7" fill="none" />
        </marker>
      </defs>
      {paths.map((path) => (
        <path
          key={path}
          d={path}
          fill="none"
          markerEnd="url(#ar26d-loop-head)"
        />
      ))}
    </svg>
  );
}

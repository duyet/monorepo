import { useEffect, useRef, useState } from "react";

/** How far the line keeps from the edge of the diagram. */
const OUT = 10;

/**
 * The line in Figure 4 that takes a failed smoke test back to the issues. Its
 * ends move with the layout, so it is drawn from where the two boxes are.
 */
export default function FlowLoop() {
  const svg = useRef<SVGSVGElement>(null);
  const [path, setPath] = useState("");

  useEffect(() => {
    const diagram = svg.current?.closest<HTMLElement>(".ar26d");
    const issues = diagram?.querySelector<HTMLElement>(".is-issues");
    const smoke = diagram?.querySelector<HTMLElement>(".is-smoke");
    if (!diagram || !issues || !smoke) return;

    function draw() {
      if (!svg.current || !issues || !smoke) return;
      const origin = svg.current.getBoundingClientRect();
      const to = issues.getBoundingClientRect();
      const from = smoke.getBoundingClientRect();
      const x = (value: number) => value - origin.left;
      const y = (value: number) => value - origin.top;
      const stacked = from.top > to.bottom && from.left < to.right;
      setPath(
        stacked
          ? // Phones: out to the left, up, and back in.
            `M ${x(from.left)} ${y(from.top + from.height / 2)} H ${-OUT} V ${y(to.top + to.height / 2)} H ${x(to.left)}`
          : // Wide: up past the empty column, across the top, and down.
            `M ${x(from.left + from.width / 2)} ${y(from.top)} V ${-OUT} H ${x(to.left + to.width / 2)} V ${y(to.top)}`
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
      {path && <path d={path} fill="none" markerEnd="url(#ar26d-loop-head)" />}
    </svg>
  );
}

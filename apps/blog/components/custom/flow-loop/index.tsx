import { useEffect, useRef, useState } from "react";

type Point = [number, number];

/** A line through the points with its corners rounded. */
function rounded(points: Point[], radius = 8): string {
  const toward = ([ax, ay]: Point, [bx, by]: Point) => {
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const step = Math.min(radius, length / 2) / length;
    return `${ax + (bx - ax) * step} ${ay + (by - ay) * step}`;
  };
  const corners = points.slice(1, -1).map((corner, index) => {
    const before = points[index] as Point;
    const after = points[index + 2] as Point;
    return `L ${toward(corner, before)} Q ${corner.join(" ")} ${toward(corner, after)}`;
  });
  return `M ${points[0]?.join(" ")} ${corners.join(" ")} L ${points.at(-1)?.join(" ")}`;
}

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
      const testMid = y(test.top + test.height / 2);
      const trackerMid = y(tracker.top + tracker.height / 2);
      // The tracker's line runs outside the smoke test's, so they never cross.
      // Each stops just short of its box, so the arrow head stays clear.
      setPaths(
        stacked
          ? // Phones: out to the left, up, and back in.
            [
              rounded([
                [x(test.left), testMid],
                [x(test.left) - 14, testMid],
                [x(test.left) - 14, midY + 14],
                [x(to.left) - 2, midY + 14],
              ]),
              rounded([
                [x(tracker.left), trackerMid],
                [x(tracker.left) - 28, trackerMid],
                [x(tracker.left) - 28, midY - 14],
                [x(to.left) - 2, midY - 14],
              ]),
            ]
          : // Wide: up past the empty column, across the top, and down.
            [
              rounded([
                [x(test.left + test.width / 2), y(test.top)],
                [x(test.left + test.width / 2), -8],
                [midX + 16, -8],
                [midX + 16, y(to.top) - 2],
              ]),
              rounded([
                [x(tracker.right), trackerMid],
                [x(tracker.right) + 10, trackerMid],
                [x(tracker.right) + 10, -20],
                [midX - 16, -20],
                [midX - 16, y(to.top) - 2],
              ]),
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
          markerWidth="9"
          markerHeight="9"
          markerUnits="userSpaceOnUse"
          orient="auto"
        >
          <path d="M0 0.5 L8 4 L0 7.5 Z" />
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

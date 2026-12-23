import { describe, expect, it } from "vitest";
import { layoutPostMedia } from "./post-media";

const table = (rows: string[]) =>
  `<table><thead><tr><th>Metric</th><th>A</th><th>B</th></tr></thead><tbody>${rows
    .map(
      (row) =>
        `<tr>${row
          .split("|")
          .map((cell) => `<td>${cell}</td>`)
          .join("")}</tr>`
    )
    .join("")}</tbody></table>`;

describe("layoutPostMedia", () => {
  it("marks a numeric table as a matrix", () => {
    const html = layoutPostMedia(
      table(["Accuracy|52.1%|43.8%", "Speed|1,203|998"])
    );
    expect(html).toContain("post-table post-table--matrix");
  });

  it("leaves a prose table unmarked", () => {
    const html = layoutPostMedia(
      table(["Why|Found approaches|Held up well", "When|Fast turns|Team work"])
    );
    expect(html).toContain('class="post-table"');
    expect(html).not.toContain("post-table--matrix");
  });

  it("still lays out image rows", () => {
    const html = layoutPostMedia('<p><img src="/a.png"><img src="/b.png"></p>');
    expect(html).toContain('class="img-row"');
  });
});

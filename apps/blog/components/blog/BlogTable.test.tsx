import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BlogTable } from "./BlogTable";

function Table({ rows }: { rows: string[][] }) {
  return (
    <BlogTable>
      <thead>
        <tr>
          <th>Metric</th>
          <th>Model A</th>
          <th>Model B</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell, index) =>
              index === 0 ? (
                <th key={index} scope="row">
                  {cell}
                </th>
              ) : (
                <td key={index}>{cell}</td>
              )
            )}
          </tr>
        ))}
      </tbody>
    </BlogTable>
  );
}

describe("BlogTable", () => {
  it("gives a table of figures the matrix treatment", () => {
    const { container } = render(
      <Table
        rows={[
          ["Accuracy", "52.1%", "43.8%"],
          ["Speed", "1,203", "998"],
          ["Cost", "$18", "$40"],
        ]}
      />
    );
    expect(container.querySelector(".post-table--matrix")).not.toBeNull();
  });

  it("keeps a prose table on the quiet default", () => {
    const { container } = render(
      <Table
        rows={[
          ["Why", "It found new approaches", "Held up well"],
          ["When", "Fast back-and-forth", "Managing a team"],
        ]}
      />
    );
    expect(container.querySelector(".post-table--matrix")).toBeNull();
    expect(container.querySelector(".post-table")).not.toBeNull();
  });

  it("keeps an emphasized cell in the table", () => {
    const { container } = render(
      <BlogTable>
        <tbody>
          <tr>
            <td>Accuracy</td>
            <td>
              <strong>52.1%</strong>
            </td>
            <td>43.8%</td>
          </tr>
        </tbody>
      </BlogTable>
    );
    expect(container.querySelector("strong")?.textContent).toBe("52.1%");
  });
});

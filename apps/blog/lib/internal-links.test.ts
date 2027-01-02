import { describe, expect, it } from "vitest";
import { canonicalPostLinks } from "./internal-links";

describe("canonicalPostLinks", () => {
  it("drops .html and trailing slashes from links between posts", () => {
    expect(
      canonicalPostLinks(
        '<a href="/2021/04/spark.html#a">a</a><a href="http://blog.duyet.net/2016/04/es6.html">b</a><a href="/en/2024/03/clickhouse/">c</a><a href="/tag/airflow/">d</a>'
      )
    ).toBe(
      '<a href="/2021/04/spark#a">a</a><a href="https://blog.duyet.net/2016/04/es6">b</a><a href="/en/2024/03/clickhouse">c</a><a href="/tag/airflow">d</a>'
    );
  });

  it("leaves other sites and non-post paths alone", () => {
    const html =
      '<a href="https://example.com/2020/01/x.html">a</a><a href="/widgets/chart.html">b</a>';
    expect(canonicalPostLinks(html)).toBe(html);
  });
});

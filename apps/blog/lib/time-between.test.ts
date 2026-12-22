import { expect, test } from "vitest";
import { timeBetween } from "./time-between";

test("says which post came first", () => {
  expect(timeBetween("2026-06-25", "2026-07-17")).toBe("22 days earlier");
  expect(timeBetween("2026-07-17", "2026-06-25")).toBe("22 days later");
});

test("two posts of one day have no gap", () => {
  expect(timeBetween("2026-06-03", "2026-06-03")).toBe("the same day");
});

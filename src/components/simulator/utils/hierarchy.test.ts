import { describe, expect, it } from "vitest";
import { makeAccount } from "../domain/testUtils";
import { calculateDepth, calculateSubtreeHeight, detectsCycle } from "./hierarchy";

describe("hierarchy utils", () => {
  const root = makeAccount({ id: "act-root", parentId: null });
  const mid = makeAccount({ id: "act-mid", parentId: "act-root" });
  const leaf = makeAccount({ id: "act-leaf", parentId: "act-mid" });
  const accounts = [root, mid, leaf];

  it("calculateDepth(null) is 1 — a root-level node's depth", () => {
    expect(calculateDepth(accounts, null)).toBe(1);
  });

  it("calculateDepth(id) returns the depth a new child attached under that node would have", () => {
    expect(calculateDepth(accounts, "act-root")).toBe(2); // a child of root would sit at depth 2
    expect(calculateDepth(accounts, "act-mid")).toBe(3); // a child of mid would sit at depth 3
    expect(calculateDepth(accounts, "act-leaf")).toBe(4); // a child of leaf would sit at depth 4
  });

  it("calculateSubtreeHeight: leaf has height 0, ancestors count the tallest branch", () => {
    expect(calculateSubtreeHeight(accounts, "act-leaf")).toBe(0);
    expect(calculateSubtreeHeight(accounts, "act-mid")).toBe(1);
    expect(calculateSubtreeHeight(accounts, "act-root")).toBe(2);
  });

  it("detectsCycle: moving a node under its own descendant is circular", () => {
    expect(detectsCycle(accounts, "act-root", "act-leaf")).toBe(true);
    expect(detectsCycle(accounts, "act-leaf", "act-root")).toBe(false);
    expect(detectsCycle(accounts, "act-root", null)).toBe(false);
    expect(detectsCycle(accounts, "act-mid", "act-mid")).toBe(true); // self-reference
  });
});

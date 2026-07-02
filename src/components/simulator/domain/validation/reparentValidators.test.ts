import { describe, expect, it } from "vitest";
import { makeAccount } from "../testUtils";
import {
  validateMaxDepthOnReparent,
  validateNewParentIsActive,
  validateNoCircularReference,
  validateReparentChangeReason,
  validateReparentPermission,
  validateReparentTypeCompatibility,
  validateTargetExists
} from "./reparentValidators";

describe("reparentValidators", () => {
  it("validateTargetExists fails only when undefined", () => {
    expect(validateTargetExists(undefined)).not.toBeNull();
    expect(validateTargetExists(makeAccount())).toBeNull();
  });

  it("validateReparentChangeReason requires >=15 chars only for Active accounts", () => {
    expect(validateReparentChangeReason("Active", "too short")).not.toBeNull();
    expect(validateReparentChangeReason("Active", "This is a sufficiently long reason")).toBeNull();
    expect(validateReparentChangeReason("Draft", "")).toBeNull(); // not required for Draft
  });

  it("validateReparentPermission fails only when not permitted", () => {
    expect(validateReparentPermission(false, "GL_Manager")).not.toBeNull();
    expect(validateReparentPermission(true, "Financial_Director")).toBeNull();
  });

  it("validateNoCircularReference detects a node being moved under its own descendant", () => {
    const grandparent = makeAccount({ id: "act-gp", parentId: null });
    const parent = makeAccount({ id: "act-p", parentId: "act-gp" });
    const child = makeAccount({ id: "act-c", parentId: "act-p" });
    const accounts = [grandparent, parent, child];

    // Moving grandparent under its own descendant (child) is circular.
    expect(validateNoCircularReference(accounts, "act-gp", "act-c", "GP", "C")).not.toBeNull();
    // Moving child under an unrelated node is fine.
    expect(validateNoCircularReference(accounts, "act-c", null, "C", undefined)).toBeNull();
  });

  it("validateNewParentIsActive requires the new parent to be Active", () => {
    expect(validateNewParentIsActive(makeAccount({ status: "Suspended" }))).not.toBeNull();
    expect(validateNewParentIsActive(makeAccount({ status: "Active" }))).toBeNull();
  });

  it("validateReparentTypeCompatibility requires matching account types", () => {
    const newParent = makeAccount({ type: "Liability" });
    expect(validateReparentTypeCompatibility("Asset", "100000", newParent)).not.toBeNull();
    expect(validateReparentTypeCompatibility("Liability", "100000", newParent)).toBeNull();
  });

  it("validateMaxDepthOnReparent accounts for the moved subtree's own height", () => {
    // Chain of 9 ancestor levels above "newParent" (depth 9), and the node being
    // moved has one child beneath it (subtree height 1) -> parentDepth(9)+1+1 = 11 > 10.
    const accounts: ReturnType<typeof makeAccount>[] = [];
    let parentId: string | null = null;
    for (let i = 1; i <= 9; i++) {
      const acc = makeAccount({ id: `act-L${i}`, code: `L${i}`, parentId });
      accounts.push(acc);
      parentId = acc.id;
    }
    const movedNode = makeAccount({ id: "act-moved", code: "MOVED", parentId: null });
    const movedChild = makeAccount({ id: "act-moved-child", code: "MC", parentId: "act-moved" });
    accounts.push(movedNode, movedChild);

    expect(validateMaxDepthOnReparent(accounts, "act-L9", "act-moved")).not.toBeNull();

    // A shallower target parent keeps it within bounds.
    expect(validateMaxDepthOnReparent(accounts, "act-L1", "act-moved")).toBeNull();
  });
});

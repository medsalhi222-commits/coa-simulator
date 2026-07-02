import { describe, expect, it } from "vitest";
import { makeAccount } from "../testUtils";
import {
  validateCodeFormat,
  validateCodeUniqueness,
  validateCreatePermission,
  validateMaxDepthOnCreate,
  validateParentExists,
  validateParentTypeCompatibility,
  validateReservedCode,
  validateRequiredFields,
  validateSiblingNameUniqueness
} from "./createAccountValidators";

describe("createAccountValidators", () => {
  it("validateRequiredFields fails when code, name, or type is missing", () => {
    expect(validateRequiredFields("", "Name", "Asset")).not.toBeNull();
    expect(validateRequiredFields("100", "", "Asset")).not.toBeNull();
    expect(validateRequiredFields("100", "Name", "")).not.toBeNull();
    expect(validateRequiredFields("100", "Name", "Asset")).toBeNull();
  });

  it("validateCodeFormat rejects non-alphanumeric or wrong-length codes", () => {
    expect(validateCodeFormat("ab")).not.toBeNull(); // too short
    expect(validateCodeFormat("a".repeat(16))).not.toBeNull(); // too long
    expect(validateCodeFormat("bad code!")).not.toBeNull(); // illegal chars
    expect(validateCodeFormat("ABC-123_9")).toBeNull();
  });

  it("validateCodeUniqueness is case-insensitive", () => {
    const accounts = [makeAccount({ code: "500200" })];
    expect(validateCodeUniqueness(accounts, "500200")).not.toBeNull();
    expect(validateCodeUniqueness(accounts, "500200".toUpperCase())).not.toBeNull();
    expect(validateCodeUniqueness(accounts, "500300")).toBeNull();
  });

  it("validateReservedCode blocks the reserved list and the SYS- prefix", () => {
    expect(validateReservedCode("999999")).not.toBeNull();
    expect(validateReservedCode("SYS-001")).not.toBeNull();
    expect(validateReservedCode("500200")).toBeNull();
  });

  it("validateCreatePermission fails only when not permitted", () => {
    expect(validateCreatePermission(false, "GL_Accountant")).not.toBeNull();
    expect(validateCreatePermission(true, "GL_Manager")).toBeNull();
  });

  it("validateParentExists resolves the node or fails", () => {
    const accounts = [makeAccount({ id: "act-p", code: "500000" })];
    expect(validateParentExists(accounts, "act-p").parentNode?.code).toBe("500000");
    expect(validateParentExists(accounts, "act-missing").failure).not.toBeNull();
  });

  it("validateParentTypeCompatibility requires matching type", () => {
    const parent = makeAccount({ type: "Expense" });
    expect(validateParentTypeCompatibility(parent, "Asset")).not.toBeNull();
    expect(validateParentTypeCompatibility(parent, "Expense")).toBeNull();
  });

  it("validateSiblingNameUniqueness is case-insensitive within the same parent", () => {
    const accounts = [makeAccount({ id: "act-1", parentId: "act-p", name: "Travel Expenses" })];
    expect(validateSiblingNameUniqueness(accounts, "act-p", "500000", "travel expenses")).not.toBeNull();
    expect(validateSiblingNameUniqueness(accounts, "act-p", "500000", "Lodging Expenses")).toBeNull();
    // Different parent, same name -> no collision
    expect(validateSiblingNameUniqueness(accounts, "act-other", "500100", "Travel Expenses")).toBeNull();
  });

  it("validateMaxDepthOnCreate blocks nesting past the 10-level threshold", () => {
    // Build a 9-level-deep chain: L1 -> L2 -> ... -> L9 (L9's own depth is 9).
    const accounts: ReturnType<typeof makeAccount>[] = [];
    let parentId: string | null = null;
    for (let i = 1; i <= 9; i++) {
      const acc = makeAccount({ id: `act-L${i}`, code: `L${i}`, parentId });
      accounts.push(acc);
      parentId = acc.id;
    }
    // Attaching under L9 is blocked...
    expect(validateMaxDepthOnCreate(accounts, "act-L9")).not.toBeNull();
    // ...while attaching one level shallower, under L8, is allowed.
    expect(validateMaxDepthOnCreate(accounts, "act-L8")).toBeNull();
  });
});

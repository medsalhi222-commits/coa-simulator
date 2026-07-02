import { describe, expect, it } from "vitest";
import { makeAccount } from "../testUtils";
import {
  validateEditChangeReason,
  validateNotArchived,
  validateProtectedCurrencyUnchanged,
  validateTargetExists
} from "./editMetadataValidators";

describe("editMetadataValidators", () => {
  it("validateTargetExists fails only when undefined", () => {
    expect(validateTargetExists(undefined)).not.toBeNull();
    expect(validateTargetExists(makeAccount())).toBeNull();
  });

  it("validateEditChangeReason requires >=15 chars only for Active accounts", () => {
    expect(validateEditChangeReason("Active", "too short")).not.toBeNull();
    expect(validateEditChangeReason("Active", "This is a sufficiently long reason")).toBeNull();
    expect(validateEditChangeReason("Draft", "")).toBeNull();
  });

  it("validateNotArchived blocks any edit on an Archived account", () => {
    expect(validateNotArchived("Archived")).not.toBeNull();
    expect(validateNotArchived("Active")).toBeNull();
  });

  it("validateProtectedCurrencyUnchanged locks currency only for system-controlled accounts", () => {
    expect(validateProtectedCurrencyUnchanged(true, "EUR", "USD", "100000")).not.toBeNull();
    expect(validateProtectedCurrencyUnchanged(true, "EUR", "EUR", "100000")).toBeNull();
    expect(validateProtectedCurrencyUnchanged(false, "EUR", "USD", "100000")).toBeNull();
  });
});

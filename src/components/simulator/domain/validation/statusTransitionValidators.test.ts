import { describe, expect, it } from "vitest";
import { AccountStatus } from "../../../../types";
import { makeAccount } from "../testUtils";
import {
  STATUS_TRANSITION_MATRIX,
  validateArchiveRequiresZeroBalance,
  validateDecommissionPermission,
  validateDeleteHasNoActiveChildren,
  validateDeleteRequiresZeroBalance,
  validateStatusActuallyChanges,
  validateStatusChangeReason,
  validateTargetExists,
  validateTransitionIsLegal
} from "./statusTransitionValidators";

const ALL_STATUSES: AccountStatus[] = ["Draft", "Active", "Suspended", "Archived", "Deleted"];

describe("statusTransitionValidators", () => {
  it("validateTargetExists fails only when undefined", () => {
    expect(validateTargetExists(undefined)).not.toBeNull();
    expect(validateTargetExists(makeAccount())).toBeNull();
  });

  it("validateStatusActuallyChanges fails on a no-op transition", () => {
    expect(validateStatusActuallyChanges("Active", "Active")).not.toBeNull();
    expect(validateStatusActuallyChanges("Active", "Suspended")).toBeNull();
  });

  it("validateStatusChangeReason requires >=15 chars only when leaving Active", () => {
    expect(validateStatusChangeReason("Active", "too short")).not.toBeNull();
    expect(validateStatusChangeReason("Active", "This is a sufficiently long reason")).toBeNull();
    expect(validateStatusChangeReason("Draft", "")).toBeNull();
  });

  it("validateTransitionIsLegal enforces the exact original transition matrix", () => {
    const legalPairs: [AccountStatus, AccountStatus][] = [
      ["Draft", "Active"],
      ["Draft", "Deleted"],
      ["Active", "Suspended"],
      ["Active", "Archived"],
      ["Active", "Deleted"],
      ["Suspended", "Active"],
      ["Suspended", "Archived"],
      ["Archived", "Active"],
      ["Deleted", "Draft"],
      ["Deleted", "Active"]
    ];
    for (const [from, to] of legalPairs) {
      expect(validateTransitionIsLegal(from, to), `${from} -> ${to} should be legal`).toBeNull();
    }

    // Every other combination should be illegal.
    for (const from of ALL_STATUSES) {
      for (const to of ALL_STATUSES) {
        if (from === to) continue;
        const isDeclaredLegal = legalPairs.some(([f, t]) => f === from && t === to);
        if (!isDeclaredLegal) {
          expect(validateTransitionIsLegal(from, to), `${from} -> ${to} should be illegal`).not.toBeNull();
        }
      }
    }
  });

  it("STATUS_TRANSITION_MATRIX matches the legal pairs used above", () => {
    expect(STATUS_TRANSITION_MATRIX.Draft).toEqual(["Active", "Deleted"]);
    expect(STATUS_TRANSITION_MATRIX.Active).toEqual(["Suspended", "Archived", "Deleted"]);
    expect(STATUS_TRANSITION_MATRIX.Suspended).toEqual(["Active", "Archived"]);
    expect(STATUS_TRANSITION_MATRIX.Archived).toEqual(["Active"]);
    expect(STATUS_TRANSITION_MATRIX.Deleted).toEqual(["Draft", "Active"]);
  });

  it("validateDeleteRequiresZeroBalance blocks deleting an account with a balance", () => {
    expect(validateDeleteRequiresZeroBalance("Deleted", makeAccount({ balance: 500 }))).not.toBeNull();
    expect(validateDeleteRequiresZeroBalance("Deleted", makeAccount({ balance: 0 }))).toBeNull();
    expect(validateDeleteRequiresZeroBalance("Archived", makeAccount({ balance: 500 }))).toBeNull(); // not deleting
  });

  it("validateDeleteHasNoActiveChildren blocks deleting a parent with live children", () => {
    const parent = makeAccount({ id: "act-p" });
    const accounts = [parent, makeAccount({ id: "act-c", parentId: "act-p", status: "Active" })];
    expect(validateDeleteHasNoActiveChildren(accounts, "Deleted", parent)).not.toBeNull();

    const accountsWithDeletedChild = [parent, makeAccount({ id: "act-c", parentId: "act-p", status: "Deleted" })];
    expect(validateDeleteHasNoActiveChildren(accountsWithDeletedChild, "Deleted", parent)).toBeNull();
  });

  it("validateArchiveRequiresZeroBalance blocks archiving a non-zero balance", () => {
    expect(validateArchiveRequiresZeroBalance("Archived", makeAccount({ balance: 10 }))).not.toBeNull();
    expect(validateArchiveRequiresZeroBalance("Archived", makeAccount({ balance: 0 }))).toBeNull();
  });

  it("validateDecommissionPermission only gates Archive/Delete transitions", () => {
    expect(validateDecommissionPermission("Archived", false, "GL_Manager")).not.toBeNull();
    expect(validateDecommissionPermission("Deleted", false, "GL_Manager")).not.toBeNull();
    expect(validateDecommissionPermission("Archived", true, "Financial_Director")).toBeNull();
    expect(validateDecommissionPermission("Suspended", false, "GL_Manager")).toBeNull(); // not gated
  });
});

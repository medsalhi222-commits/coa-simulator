import { describe, expect, it } from "vitest";
import { DEFAULT_CREATE_FORM, DEFAULT_SIM_USER } from "../../simulator.types";
import { makeAccount } from "../testUtils";
import { runCreateAccountRule } from "./createAccountEngine";

const timestamp = "2026-07-01T00:00:00.000Z";

describe("createAccountEngine (end-to-end)", () => {
  it("rejects a GL_Accountant trying to create an Active account", () => {
    const outcome = runCreateAccountRule(
      [],
      { ...DEFAULT_CREATE_FORM, code: "500200", name: "Travel", status: "Active" },
      { ...DEFAULT_SIM_USER, role: "GL_Accountant" },
      timestamp
    );
    expect(outcome.simResult.success).toBe(false);
    expect(outcome.simResult.exceptionCode).toBe("ERR-COA-ROLE-ACTIVATION-DENIED");
  });

  it("rejects a duplicate account code (case-insensitive)", () => {
    const accounts = [makeAccount({ code: "500200" })];
    const outcome = runCreateAccountRule(
      accounts,
      { ...DEFAULT_CREATE_FORM, code: "500200", name: "Travel" },
      DEFAULT_SIM_USER,
      timestamp
    );
    expect(outcome.simResult.success).toBe(false);
    expect(outcome.simResult.exceptionCode).toBe("ERR-COA-DUPLICATE-CODE");
  });

  it("creates a Draft account and appends it to the accounts array", () => {
    const outcome = runCreateAccountRule(
      [],
      { ...DEFAULT_CREATE_FORM, code: "500200", name: "Travel Expenses" },
      DEFAULT_SIM_USER,
      timestamp
    );
    expect(outcome.simResult.success).toBe(true);
    expect(outcome.mutations?.accounts).toHaveLength(1);
    expect(outcome.mutations?.accounts?.[0].code).toBe("500200");
    expect(outcome.mutations?.eventsToPrepend?.map((e) => e.eventName)).toEqual(["AccountCreated"]);
    expect(outcome.simResult.eventsPublished).toEqual(["AccountCreated"]);
  });

  it("creating-and-activating publishes both events with AccountActivated on top of the log", () => {
    const outcome = runCreateAccountRule(
      [],
      { ...DEFAULT_CREATE_FORM, code: "500200", name: "Travel Expenses", status: "Active" },
      { ...DEFAULT_SIM_USER, role: "GL_Manager" },
      timestamp
    );
    expect(outcome.simResult.success).toBe(true);
    // eventsPublished stays chronological (matches original UI copy)...
    expect(outcome.simResult.eventsPublished).toEqual(["AccountCreated", "AccountActivated"]);
    // ...but what actually gets prepended onto the log is newest-first, exactly
    // matching the original component's chained setEventLog behavior.
    expect(outcome.mutations?.eventsToPrepend?.map((e) => e.eventName)).toEqual(["AccountActivated", "AccountCreated"]);
  });

  it("blocks nesting a child under a parent of a different type", () => {
    const accounts = [makeAccount({ id: "act-p", code: "500000", type: "Expense" })];
    const outcome = runCreateAccountRule(
      accounts,
      { ...DEFAULT_CREATE_FORM, code: "500200", name: "New", type: "Asset", parentId: "act-p" },
      DEFAULT_SIM_USER,
      timestamp
    );
    expect(outcome.simResult.exceptionCode).toBe("ERR-COA-TYPE-MISMATCH");
  });
});

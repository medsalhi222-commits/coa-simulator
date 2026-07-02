import { describe, expect, it } from "vitest";
import {
  DEFAULT_POST_FORM,
  DEFAULT_REPARENT_FORM,
  DEFAULT_SIM_USER,
  DEFAULT_STATUS_FORM
} from "../../simulator.types";
import { makeAccount } from "../testUtils";
import { runEditMetadataRule } from "./editMetadataEngine";
import { runPostingRule } from "./postingEngine";
import { runReparentRule } from "./reparentEngine";
import { runStatusTransitionRule } from "./statusTransitionEngine";

const timestamp = "2026-07-01T00:00:00.000Z";

describe("reparentEngine (end-to-end)", () => {
  it("blocks a GL_Manager (needs Financial_Director+) from re-parenting", () => {
    const target = makeAccount({ id: "act-t", status: "Draft" });
    const outcome = runReparentRule(
      [target],
      { ...DEFAULT_REPARENT_FORM, accountId: "act-t" },
      { ...DEFAULT_SIM_USER, role: "GL_Manager" },
      timestamp
    );
    expect(outcome.simResult.exceptionCode).toBe("ERR-COA-ROLE-REPARENT-DENIED");
  });

  it("blocks a circular move and permits a valid one, publishing ParentChanged", () => {
    const grandparent = makeAccount({ id: "act-gp", code: "GP", status: "Active" });
    const parent = makeAccount({ id: "act-p", code: "P", parentId: "act-gp", status: "Active" });
    const child = makeAccount({ id: "act-c", code: "C", parentId: "act-p", status: "Draft" });
    const accounts = [grandparent, parent, child];
    const director = { ...DEFAULT_SIM_USER, role: "Financial_Director" as const };

    const circular = runReparentRule(
      accounts,
      {
        ...DEFAULT_REPARENT_FORM,
        accountId: "act-gp",
        newParentId: "act-c",
        changeReason: "Reorganizing the chart of accounts structure"
      },
      director,
      timestamp
    );
    expect(circular.simResult.exceptionCode).toBe("ERR-COA-CIRCULAR-REFERENCE");

    const valid = runReparentRule(
      accounts,
      {
        ...DEFAULT_REPARENT_FORM,
        accountId: "act-c",
        newParentId: "act-gp",
        changeReason: "Reorganizing the chart of accounts structure"
      },
      director,
      timestamp
    );
    expect(valid.simResult.success).toBe(true);
    expect(valid.simResult.eventsPublished).toEqual(["ParentChanged"]);
    expect(valid.mutations?.accounts?.find((a) => a.id === "act-c")?.parentId).toBe("act-gp");
  });
});

describe("statusTransitionEngine (end-to-end)", () => {
  it("rejects an illegal transition (Draft -> Archived)", () => {
    const target = makeAccount({ id: "act-t", status: "Draft" });
    const outcome = runStatusTransitionRule(
      [target],
      { ...DEFAULT_STATUS_FORM, accountId: "act-t", newStatus: "Archived" },
      { ...DEFAULT_SIM_USER, role: "Financial_Director" },
      timestamp
    );
    expect(outcome.simResult.exceptionCode).toBe("ERR-COA-INVALID-STATUS-TRANSITION");
  });

  it("blocks archiving a non-zero-balance account, allows it once cleared", () => {
    const target = makeAccount({ id: "act-t", status: "Active", balance: 100 });
    const director = { ...DEFAULT_SIM_USER, role: "Financial_Director" as const };

    const blocked = runStatusTransitionRule(
      [target],
      { ...DEFAULT_STATUS_FORM, accountId: "act-t", newStatus: "Archived", changeReason: "Clearing out this old account for good" },
      director,
      timestamp
    );
    expect(blocked.simResult.exceptionCode).toBe("ERR-COA-BALANCE-NOT-ZERO");

    const cleared = { ...target, balance: 0 };
    const allowed = runStatusTransitionRule(
      [cleared],
      { ...DEFAULT_STATUS_FORM, accountId: "act-t", newStatus: "Archived", changeReason: "Clearing out this old account for good" },
      director,
      timestamp
    );
    expect(allowed.simResult.success).toBe(true);
    expect(allowed.simResult.eventsPublished).toEqual(["AccountArchived"]);
  });

  it("requires Financial_Director+ to delete/archive even with a valid transition", () => {
    const target = makeAccount({ id: "act-t", status: "Active", balance: 0 });
    const outcome = runStatusTransitionRule(
      [target],
      { ...DEFAULT_STATUS_FORM, accountId: "act-t", newStatus: "Archived", changeReason: "Clearing out this old account for good" },
      { ...DEFAULT_SIM_USER, role: "GL_Manager" },
      timestamp
    );
    expect(outcome.simResult.exceptionCode).toBe("ERR-COA-ROLE-DECOMMISSION-DENIED");
  });
});

describe("editMetadataEngine (end-to-end)", () => {
  it("blocks editing an Archived account", () => {
    const target = makeAccount({ id: "act-t", status: "Archived" });
    const outcome = runEditMetadataRule([target], { accountId: "act-t", name: "New Name", description: "", currency: "ANY", postingBlocked: false, changeReason: "" }, DEFAULT_SIM_USER, timestamp);
    expect(outcome.simResult.exceptionCode).toBe("ERR-COA-ARCHIVED-READONLY");
  });

  it("does not include resetForm in mutations on success (original never resets editForm)", () => {
    const target = makeAccount({ id: "act-t", status: "Draft" });
    const outcome = runEditMetadataRule(
      [target],
      { accountId: "act-t", name: "Renamed", description: "d", currency: "ANY", postingBlocked: false, changeReason: "" },
      DEFAULT_SIM_USER,
      timestamp
    );
    expect(outcome.simResult.success).toBe(true);
    expect(outcome.mutations?.resetForm).toBeUndefined();
    expect(outcome.mutations?.clearSelection).toBe(true);
  });
});

describe("postingEngine (end-to-end)", () => {
  it("rejects postings on a non-postable header account", () => {
    const header = makeAccount({ id: "act-h", isPostable: false });
    const outcome = runPostingRule([header], { ...DEFAULT_POST_FORM, accountId: "act-h" }, DEFAULT_SIM_USER, timestamp);
    expect(outcome.simResult.exceptionCode).toBe("ERR-COA-HEADER-NOT-POSTABLE");
  });

  it("rolls a debit posting up through every ancestor", () => {
    const root = makeAccount({ id: "act-root", code: "ROOT", parentId: null, isPostable: false, balance: 0 });
    const mid = makeAccount({ id: "act-mid", code: "MID", parentId: "act-root", isPostable: false, balance: 0 });
    const leaf = makeAccount({ id: "act-leaf", code: "LEAF", parentId: "act-mid", isPostable: true, balance: 0, currency: "EUR" });
    const accounts = [root, mid, leaf];

    const outcome = runPostingRule(
      accounts,
      { accountId: "act-leaf", amount: "250", isDebit: true, currency: "EUR" },
      DEFAULT_SIM_USER,
      timestamp
    );

    expect(outcome.simResult.success).toBe(true);
    const updated = outcome.mutations!.accounts!;
    expect(updated.find((a) => a.id === "act-leaf")!.balance).toBe(250);
    expect(updated.find((a) => a.id === "act-mid")!.balance).toBe(250);
    expect(updated.find((a) => a.id === "act-root")!.balance).toBe(250);
  });

  it("a credit posting decreases the balance", () => {
    const leaf = makeAccount({ id: "act-leaf", balance: 100, currency: "EUR" });
    const outcome = runPostingRule(
      [leaf],
      { accountId: "act-leaf", amount: "40", isDebit: false, currency: "EUR" },
      DEFAULT_SIM_USER,
      timestamp
    );
    expect(outcome.mutations!.accounts!.find((a) => a.id === "act-leaf")!.balance).toBe(60);
  });
});

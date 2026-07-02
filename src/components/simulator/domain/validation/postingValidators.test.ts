import { describe, expect, it } from "vitest";
import { makeAccount } from "../testUtils";
import {
  validateAccountIsActive,
  validateCurrencyMatches,
  validateIsPostable,
  validateNotPostingBlocked,
  validateNotSystemControlled,
  validateTargetExists
} from "./postingValidators";

describe("postingValidators", () => {
  it("validateTargetExists fails only when undefined", () => {
    expect(validateTargetExists(undefined)).not.toBeNull();
    expect(validateTargetExists(makeAccount())).toBeNull();
  });

  it("validateAccountIsActive requires Active status", () => {
    expect(validateAccountIsActive(makeAccount({ status: "Suspended" }))).not.toBeNull();
    expect(validateAccountIsActive(makeAccount({ status: "Active" }))).toBeNull();
  });

  it("validateNotPostingBlocked respects the administrative block flag", () => {
    expect(validateNotPostingBlocked(makeAccount({ postingBlocked: true }))).not.toBeNull();
    expect(validateNotPostingBlocked(makeAccount({ postingBlocked: false }))).toBeNull();
  });

  it("validateIsPostable rejects structural header accounts", () => {
    expect(validateIsPostable(makeAccount({ isPostable: false }))).not.toBeNull();
    expect(validateIsPostable(makeAccount({ isPostable: true }))).toBeNull();
  });

  it("validateNotSystemControlled rejects subledger-controlled accounts", () => {
    expect(validateNotSystemControlled(makeAccount({ isSystemControlled: true }))).not.toBeNull();
    expect(validateNotSystemControlled(makeAccount({ isSystemControlled: false }))).toBeNull();
  });

  it("validateCurrencyMatches allows ANY, otherwise requires an exact match", () => {
    expect(validateCurrencyMatches(makeAccount({ currency: "ANY" }), "JPY")).toBeNull();
    expect(validateCurrencyMatches(makeAccount({ currency: "EUR" }), "USD")).not.toBeNull();
    expect(validateCurrencyMatches(makeAccount({ currency: "EUR" }), "EUR")).toBeNull();
  });
});

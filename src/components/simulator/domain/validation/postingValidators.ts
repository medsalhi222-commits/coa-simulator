import { AccountNode } from "../../../../types";
import { fail, ValidationOutcome } from "./Result";

export function validateTargetExists(targetAcc: AccountNode | undefined): ValidationOutcome {
  if (!targetAcc) {
    return fail(
      "POSTING PIPELINE ERROR",
      "Please select an account in the ledger hierarchy view to run a transaction posting simulation.",
      ["BR-COA-PST-04 Manual Account Posting Entitlement"],
      "ERR-COA-NODE-NOT-FOUND"
    );
  }
  return null;
}

/** BR-COA-CON-04 / BR-COA-STS-01: only Active accounts accept postings. */
export function validateAccountIsActive(targetAcc: AccountNode): ValidationOutcome {
  if (targetAcc.status !== "Active") {
    return fail(
      "TRANSACTION REJECTED: INVALID STATE",
      `The general ledger rejects postings targeting accounts outside 'Active' status. Account '${targetAcc.code}' is currently in state '${targetAcc.status}'.`,
      ["BR-COA-CON-04 Inactive Status Posting Blizzard", "BR-COA-STS-01 Status Lifecycle Definition Lifecycle"],
      "ERR-COA-ACCOUNT-INACTIVE-FOR-POSTING"
    );
  }
  return null;
}

/** BR-COA-PST-05: an administrative posting block takes precedence over an otherwise-valid posting. */
export function validateNotPostingBlocked(targetAcc: AccountNode): ValidationOutcome {
  if (targetAcc.postingBlocked) {
    return fail(
      "POSTING BLOCKED",
      `The account G/L '${targetAcc.code}' has an active administrative posting block enabled. Remove the block before running entries.`,
      ["BR-COA-PST-05 Temporary Posting Block Toggle"],
      "ERR-COA-POSTING-TEMPORARILY-BLOCKED"
    );
  }
  return null;
}

/** BR-COA-PST-02 / BR-COA-CON-02: structural header accounts cannot receive direct postings. */
export function validateIsPostable(targetAcc: AccountNode): ValidationOutcome {
  if (!targetAcc.isPostable) {
    return fail(
      "TRANSACTION REJECTED: SUMMARY HEADER",
      `Account G/L '${targetAcc.code}' is a Structural Header Node (IsPostable = False). Postings must be directed onto leaf level nodes; values roll up into headers dynamically.`,
      ["BR-COA-PST-02 Structural Header Zero-Posting Restriction", "BR-COA-CON-02 Header Accounts Zero-Posting Restriction"],
      "ERR-COA-HEADER-NOT-POSTABLE"
    );
  }
  return null;
}

/** BR-COA-PST-03: system-controlled (subledger) accounts reject manual postings. */
export function validateNotSystemControlled(targetAcc: AccountNode): ValidationOutcome {
  if (targetAcc.isSystemControlled) {
    return fail(
      "MANUAL ENTRY PROHIBITED",
      `Account G/L '${targetAcc.code}' is system-controlled (SYS). Manual general journal entries are disabled; postings must originate automatically from subledger integration events.`,
      ["BR-COA-PST-03 Subledger and Automatic System Control Accounts"],
      "ERR-COA-SYSTEM-CONTROLLED-MANUAL-BLOCKED"
    );
  }
  return null;
}

/** BR-COA-CUR-02: a restricted-currency account only accepts postings in that currency. */
export function validateCurrencyMatches(targetAcc: AccountNode, postingCurrency: string): ValidationOutcome {
  if (targetAcc.currency !== "ANY" && targetAcc.currency !== postingCurrency) {
    return fail(
      "CURRENCY ALIGNMENT FAILURE",
      `Account G/L '${targetAcc.code}' is denominated in restricted currency '${targetAcc.currency}'. Posting transaction line expressed in '${postingCurrency}' is rejected.`,
      ["BR-COA-CUR-02 Specific Currency Restriction Guardrail"],
      "ERR-COA-CURRENCY-MISMATCH"
    );
  }
  return null;
}

import { AccountNode, AccountStatus } from "../../../../types";
import { fail, ValidationOutcome } from "./Result";

export function validateTargetExists(targetAcc: AccountNode | undefined): ValidationOutcome {
  if (!targetAcc) {
    return fail(
      "METADATA ADAPTER EXCEPTION",
      "Please select an account from the tree list to initiate properties modification.",
      ["BR-COA-CRE-01 Required Fields Specification"],
      "ERR-COA-NODE-NOT-FOUND"
    );
  }
  return null;
}

/** BR-COA-AUD-03: a >=15 char change reason is required to edit an Active account. */
export function validateEditChangeReason(status: AccountStatus, changeReason: string): ValidationOutcome {
  if (status === "Active" && (!changeReason || changeReason.trim().length < 15)) {
    return fail(
      "JUSTIFICATION VERIFICATION REFUSED",
      "A comprehensive modification reason (minimum 15 characters) must be declared to alter active general ledger account nodes.",
      ["BR-COA-AUD-03 Mandatory Modification Justification"],
      "ERR-COA-CHANGE-REASON-REQUIRED"
    );
  }
  return null;
}

/** BR-COA-CON-05: archived accounts are entirely read-only. */
export function validateNotArchived(status: AccountStatus): ValidationOutcome {
  if (status === "Archived") {
    return fail(
      "IMMUTABILITY PROTOCOL EXCEPTION",
      "Archived accounts are completely read-only. Editing labels, currencies, description, or toggling posting states is locked by system rules.",
      ["BR-COA-CON-05 Archived Account Immutable Freeze"],
      "ERR-COA-ARCHIVED-READONLY"
    );
  }
  return null;
}

/** BR-COA-LOC-03: system-controlled accounts have a protected (locked) currency. */
export function validateProtectedCurrencyUnchanged(
  isSystemControlled: boolean,
  currentCurrency: string,
  newCurrency: string,
  accountCode: string
): ValidationOutcome {
  if (isSystemControlled && newCurrency !== currentCurrency) {
    return fail(
      "PROTECTED PARAMETER LOCKED",
      `The default currency of system control account '${accountCode}' is protected against localized adjustments to preserve reconciliation links.`,
      ["BR-COA-LOC-03 Protected System Account Shielding"],
      "ERR-COA-PROTECTED-LOCKED"
    );
  }
  return null;
}

import { AccountNode, AccountStatus } from "../../../../types";
import { fail, ValidationOutcome } from "./Result";

/** BR-COA-STS-02: legal next-states for each current status, verbatim from the original if/else chain. */
export const STATUS_TRANSITION_MATRIX: Record<AccountStatus, AccountStatus[]> = {
  Draft: ["Active", "Deleted"],
  Active: ["Suspended", "Archived", "Deleted"],
  Suspended: ["Active", "Archived"],
  Archived: ["Active"],
  Deleted: ["Draft", "Active"]
};

export function validateTargetExists(targetAcc: AccountNode | undefined): ValidationOutcome {
  if (!targetAcc) {
    return fail(
      "STATUS PIPELINE EXCEPTION",
      "Please select an account from the browser list to execute a state lifecycle transition.",
      ["BR-COA-STS-02 State Transition Integrity Matrix"],
      "ERR-COA-NODE-NOT-FOUND"
    );
  }
  return null;
}

export function validateStatusActuallyChanges(oldStatus: AccountStatus, newStatus: AccountStatus): ValidationOutcome {
  if (oldStatus === newStatus) {
    return fail(
      "TRANSITION IDLE",
      `The general ledger node is already assigned the status '${newStatus}'.`,
      ["BR-COA-STS-02 State Transition Integrity Matrix"],
      "ERR-COA-TRANSITION-IDLE"
    );
  }
  return null;
}

/** BR-COA-AUD-03: a >=15 char change reason is required when leaving Active. */
export function validateStatusChangeReason(oldStatus: AccountStatus, changeReason: string): ValidationOutcome {
  if (oldStatus === "Active" && (!changeReason || changeReason.trim().length < 15)) {
    return fail(
      "JUSTIFICATION VERIFICATION REFUSED",
      "A descriptive explanation (minimum 15 characters) must be supplied before transitioning an Active account out of production.",
      ["BR-COA-AUD-03 Mandatory Modification Justification"],
      "ERR-COA-CHANGE-REASON-REQUIRED"
    );
  }
  return null;
}

export function validateTransitionIsLegal(oldStatus: AccountStatus, newStatus: AccountStatus): ValidationOutcome {
  const isValid = STATUS_TRANSITION_MATRIX[oldStatus]?.includes(newStatus) ?? false;
  if (!isValid) {
    return fail(
      "LIFECYCLE TRANSITION VIOLATION",
      `Transition from status '${oldStatus}' directly to status '${newStatus}' is prohibited under COA master data standards. This keeps the accounting records sequence coherent.`,
      ["BR-COA-STS-02 State Transition Integrity Matrix"],
      "ERR-COA-INVALID-STATUS-TRANSITION"
    );
  }
  return null;
}

/** BR-COA-STS-03 / BR-COA-CON-01: an account with a non-zero balance cannot be soft-deleted. */
export function validateDeleteRequiresZeroBalance(newStatus: AccountStatus, targetAcc: AccountNode): ValidationOutcome {
  if (newStatus === "Deleted" && targetAcc.balance !== 0) {
    return fail(
      "LEDGER INTEGRITY BLOCK",
      `The account G/L '${targetAcc.code}' cannot be deleted because it carries a historical ledger balance of ${targetAcc.balance}. Accounts with posted entries can only be Suspended or Archived.`,
      ["BR-COA-STS-03 Soft Delete Eligibility Criteria", "BR-COA-CON-01 Transactions Existence Deletion Blocker"],
      "ERR-COA-TRANSACTIONS-EXIST-NO-DELETE"
    );
  }
  return null;
}

/** BR-COA-STS-03: an account with active (non-deleted) children cannot be deleted. */
export function validateDeleteHasNoActiveChildren(
  accounts: AccountNode[],
  newStatus: AccountStatus,
  targetAcc: AccountNode
): ValidationOutcome {
  if (newStatus === "Deleted") {
    const hasChildren = accounts.some((a) => a.parentId === targetAcc.id && a.status !== "Deleted");
    if (hasChildren) {
      return fail(
        "HIERARCHICAL DELETE CONFLICT",
        `Cannot delete G/L '${targetAcc.code}' because it acts as parent to active children nodes. Parent nodes must remain defined while child subledger accounts are operational.`,
        ["BR-COA-STS-03 Soft Delete Eligibility Criteria"],
        "ERR-COA-PARENT-DELETE-BLOCKED"
      );
    }
  }
  return null;
}

/** BR-COA-STS-04: an account must be cleared to a zero balance before archiving. */
export function validateArchiveRequiresZeroBalance(newStatus: AccountStatus, targetAcc: AccountNode): ValidationOutcome {
  if (newStatus === "Archived" && targetAcc.balance !== 0) {
    return fail(
      "ARCHIVE COMPLIANCE FAILURE",
      `Account G/L '${targetAcc.code}' carries active balances of ${targetAcc.balance}. Under international accounting standards (IFRS/US-GAAP), accounts must be cleared to exactly 0.00 functional currency before archiving.`,
      ["BR-COA-STS-04 Archive Financial Criteria"],
      "ERR-COA-BALANCE-NOT-ZERO"
    );
  }
  return null;
}

/** BR-COA-SEC-03 / BR-COA-SEC-04: archiving/deleting requires executive privileges. */
export function validateDecommissionPermission(
  newStatus: AccountStatus,
  isPermitted: boolean,
  role: string
): ValidationOutcome {
  if ((newStatus === "Archived" || newStatus === "Deleted") && !isPermitted) {
    return fail(
      "PRIVILEGED AUTHORIZATION REQUIRED",
      `Operating role '${role}' is barred from archiving or deleting general ledger accounts. This high-risk metadata action requires executive 'Financial_Director' authorization.`,
      ["BR-COA-SEC-03 Archive and Delete Executive Controls"],
      "ERR-COA-ROLE-DECOMMISSION-DENIED"
    );
  }
  return null;
}

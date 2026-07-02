import { AccountNode, AccountType, AccountStatus } from "../../../../types";
import { calculateDepth, calculateSubtreeHeight, detectsCycle } from "../../utils/hierarchy";
import { fail, ValidationOutcome } from "./Result";

/** BR-COA-AUD-03: a >=15 char change reason is required when moving an Active account. */
export function validateReparentChangeReason(status: AccountStatus, changeReason: string): ValidationOutcome {
  if (status === "Active" && (!changeReason || changeReason.trim().length < 15)) {
    return fail(
      "JUSTIFICATION VERIFICATION REFUSED",
      "Operational security policies require a mandatory, explanatory 'Change Reason' (minimum 15 characters) before modifying hierarchy parameters of Active general ledger accounts.",
      ["BR-COA-AUD-03 Mandatory Modification Justification"],
      "ERR-COA-CHANGE-REASON-REQUIRED"
    );
  }
  return null;
}

/** BR-COA-SEC-01 / BR-COA-SEC-03: only Financial_Director/System_Administrator may re-parent. */
export function validateReparentPermission(isPermitted: boolean, role: string): ValidationOutcome {
  if (!isPermitted) {
    return fail(
      "PRIVILEGED ESCALATION EXCEPTION",
      `Operating tier '${role}' is barred from altering parent-child structure relations. Modifying the organizational structure requires 'Financial_Director' executive privileges.`,
      ["BR-COA-SEC-01 Role-Based Access Control Structure", "BR-COA-SEC-03 Archive and Delete Executive Controls"],
      "ERR-COA-ROLE-REPARENT-DENIED"
    );
  }
  return null;
}

/** BR-COA-PAR-03 / BR-COA-CON-03: the new parent must not be a descendant of the node being moved. */
export function validateNoCircularReference(
  accounts: AccountNode[],
  targetId: string,
  newParentId: string | null,
  targetCode: string,
  newParentCode: string | undefined
): ValidationOutcome {
  if (detectsCycle(accounts, targetId, newParentId)) {
    return fail(
      "CYCLIC LOOP GRAPH VIOLATION",
      `The proposed relationship is illegal. Setting Parent to G/L '${newParentCode}' forms a circular loop since G/L '${newParentCode}' currently depends on or descends from G/L '${targetCode}'.`,
      ["BR-COA-PAR-03 Strict Circular Reference Prevention", "BR-COA-CON-03 Zero-Circular Loop Graph Validation"],
      "ERR-COA-CIRCULAR-REFERENCE"
    );
  }
  return null;
}

/** BR-COA-PAR-05: the new parent must be Active. */
export function validateNewParentIsActive(newParentNode: AccountNode): ValidationOutcome {
  if (newParentNode.status !== "Active") {
    return fail(
      "INACTIVE ANCESTOR BLOCK",
      `Structure update aborted. Cannot attach a node under a parent with status '${newParentNode.status}'. Parents must be in 'Active' state to facilitate consolidation rollups.`,
      ["BR-COA-PAR-05 Re-Parenting Node Mutation Validation"],
      "ERR-COA-PARENT-INACTIVE"
    );
  }
  return null;
}

/** BR-COA-PAR-05: moving a node under a parent of a different type is not allowed. */
export function validateReparentTypeCompatibility(
  targetType: AccountType,
  targetCode: string,
  newParentNode: AccountNode
): ValidationOutcome {
  if (newParentNode.type !== targetType) {
    return fail(
      "HIERARCHY MISMATCH ERROR",
      `Cannot relocate G/L '${targetCode}' (type '${targetType}') under Parent G/L '${newParentNode.code}' (type '${newParentNode.type}'). Account types must match to prevent balance sheet aggregation anomalies.`,
      ["BR-COA-PAR-05 Re-Parenting Node Mutation Validation"],
      "ERR-COA-TYPE-MISMATCH"
    );
  }
  return null;
}

/** BR-COA-PAR-02: the moved subtree must not push any branch past 10 levels deep. */
export function validateMaxDepthOnReparent(accounts: AccountNode[], newParentId: string, targetId: string): ValidationOutcome {
  const parentDepth = calculateDepth(accounts, newParentId);
  const subtreeHeight = calculateSubtreeHeight(accounts, targetId);
  if (parentDepth + 1 + subtreeHeight > 10) {
    return fail(
      "HIERARCHICAL RECURSION FAILURE",
      `Moving this node would create a subtree path depth of ${parentDepth + 1 + subtreeHeight}, exceeding the maximum allowed limit of 10 levels. Relocation denied.`,
      ["BR-COA-PAR-02 Maximum Allowed Hierarchy Depth"],
      "ERR-COA-MAX-DEPTH-EXCEEDED"
    );
  }
  return null;
}

/** BR-COA-PAR-05: the target account to move must exist. */
export function validateTargetExists(targetAcc: AccountNode | undefined): ValidationOutcome {
  if (!targetAcc) {
    return fail(
      "HIERARCHY TARGET EXCEPTION",
      "Please select a valid target account node to initiate structural re-parenting.",
      ["BR-COA-PAR-05 Re-Parenting Node Mutation Validation"],
      "ERR-COA-NODE-NOT-FOUND"
    );
  }
  return null;
}

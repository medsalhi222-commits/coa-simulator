import { AccountNode, AccountType } from "../../../../types";
import { calculateDepth } from "../../utils/hierarchy";
import { fail, ValidationOutcome } from "./Result";

/** BR-COA-CRE-01: code and name and type are mandatory. */
export function validateRequiredFields(code: string, name: string, type: AccountType | ""): ValidationOutcome {
  if (!code || !name || !type) {
    return fail(
      "COMPILATION REJECTED",
      "Master data initialization aborted. Alphanumeric Code and Name parameters are mandatory.",
      ["BR-COA-CRE-01 Required Fields Specification"],
      "ERR-COA-MANDATORY-MISSING"
    );
  }
  return null;
}

/** BR-COA-CRE-04 / BR-COA-NUM-05: code must match the alphanumeric mask. */
export function validateCodeFormat(code: string): ValidationOutcome {
  const codeRegex = /^[a-zA-Z0-9-_]{3,15}$/;
  if (!codeRegex.test(code)) {
    return fail(
      "FORMAT VERIFICATION FAILURE",
      `The requested account code '${code}' violates the system validation mask constraints. Code must be alphanumeric (3-15 chars) without spaces or complex symbols.`,
      ["BR-COA-CRE-04 Core Field Validations", "BR-COA-NUM-05 Manual Coding Validation"],
      "ERR-COA-CODE-INVALID-FORMAT"
    );
  }
  return null;
}

/** BR-COA-NUM-01 / BR-COA-CON-01: account codes are globally unique (case-insensitive). */
export function validateCodeUniqueness(accounts: AccountNode[], code: string): ValidationOutcome {
  const isDuplicate = accounts.some((a) => a.code.toLowerCase() === code.toLowerCase());
  if (isDuplicate) {
    return fail(
      "PRIMARY KEY COLLISION",
      `The Account Code '${code}' is already registered in the Company Ledger. Duplicate codification is strictly blocked under ACID schema constraints.`,
      ["BR-COA-NUM-01 Strict Account Code Uniqueness"],
      "ERR-COA-DUPLICATE-CODE"
    );
  }
  return null;
}

/** BR-COA-NUM-03: certain code ranges/prefixes are reserved for system use. */
export function validateReservedCode(code: string): ValidationOutcome {
  const reservedCodes = ["999999", "399999", "100000"];
  if (reservedCodes.includes(code) || code.startsWith("SYS-")) {
    return fail(
      "RESERVED SCHEMA CONFLICT",
      `The codification range containing '${code}' is permanently reserved for system balancing processes, currency clearing, or automatic reconciliations.`,
      ["BR-COA-NUM-03 Reserved System Code Ranges"],
      "ERR-COA-RESERVED-CODE"
    );
  }
  return null;
}

/** BR-COA-CRE-02: the referenced parent must exist. Returns the resolved node on success. */
export function validateParentExists(
  accounts: AccountNode[],
  parentId: string
): { parentNode: AccountNode | null; failure: ValidationOutcome } {
  const parentNode = accounts.find((a) => a.id === parentId) ?? null;
  if (!parentNode) {
    return {
      parentNode: null,
      failure: fail(
        "HIERARCHICAL STRUCTURAL INTEGRITY LOSS",
        "The referenced Parent ID does not exist in the active tenant database.",
        ["BR-COA-CRE-02 Optional Fields Specification"],
        "ERR-COA-PARENT-NOT-FOUND"
      )
    };
  }
  return { parentNode, failure: null };
}

/** BR-COA-CRE-06: a child account's type must match its parent's type. */
export function validateParentTypeCompatibility(parentNode: AccountNode, childType: AccountType): ValidationOutcome {
  if (parentNode.type !== childType) {
    return fail(
      "HIERARCHICAL MISMATCH ERROR",
      `A child account of type '${childType}' cannot be attached under a parent account of category '${parentNode.type}'. Categories must align structurally to guarantee reliable reporting summaries.`,
      ["BR-COA-CRE-06 Parent Account Hierarchy Compatibility"],
      "ERR-COA-TYPE-MISMATCH"
    );
  }
  return null;
}

/** BR-COA-CRE-05: sibling account names under the same parent must be unique. */
export function validateSiblingNameUniqueness(
  accounts: AccountNode[],
  parentId: string,
  parentCode: string,
  name: string
): ValidationOutcome {
  const collision = accounts.some((a) => a.parentId === parentId && a.name.toLowerCase() === name.toLowerCase());
  if (collision) {
    return fail(
      "SIBLING LABEL ENVELOPE COLLISION",
      `A sibling account named '${name}' is already registered under Parent '${parentCode}'. Sibling naming under a local parent must be unique.`,
      ["BR-COA-CRE-05 Duplicate Account Prevention"],
      "ERR-COA-DUPLICATE-SIBLING-NAME"
    );
  }
  return null;
}

/** BR-COA-PAR-02: hierarchy depth is capped at 10 levels. */
export function validateMaxDepthOnCreate(accounts: AccountNode[], parentId: string): ValidationOutcome {
  const parentDepth = calculateDepth(accounts, parentId);
  if (parentDepth + 1 > 10) {
    return fail(
      "HIERARCHICAL RECURSION FAILURE",
      `Adding this node would result in a hierarchy depth of ${parentDepth + 1}, exceeding the enterprise threshold of 10 levels. Nesting blocked to maintain search execution bounds.`,
      ["BR-COA-PAR-02 Maximum Allowed Hierarchy Depth"],
      "ERR-COA-MAX-DEPTH-EXCEEDED"
    );
  }
  return null;
}

/** BR-COA-SEC-01 / BR-COA-SEC-02: role must be entitled to save with the requested status. */
export function validateCreatePermission(isPermitted: boolean, role: string): ValidationOutcome {
  if (!isPermitted) {
    return fail(
      "AUTHORIZATION REJECTED",
      `Operating tier '${role}' is entitled to save records ONLY in Draft state. Promotion to Active status requires validation approval by a GL_Manager or Financial_Director.`,
      ["BR-COA-SEC-01 Role-Based Access Control Structure", "BR-COA-SEC-02 Create and Edit Action Entitlements"],
      "ERR-COA-ROLE-ACTIVATION-DENIED"
    );
  }
  return null;
}

import { AccountStatus } from "../../../../types";
import { OperatorRole } from "../../simulator.types";

/**
 * Centralizes every role-based authorization decision used by the COA engine.
 * Each method mirrors an existing BR-COA-SEC rule from the original component;
 * no new permission logic is introduced.
 */
export class PermissionEngine {
  /** BR-COA-SEC-01 / BR-COA-SEC-02: only GL_Manager+ may save a new account as Active. */
  canCreateAccountWithStatus(role: OperatorRole, status: AccountStatus): boolean {
    if (role === "GL_Accountant" && status === "Active") return false;
    return true;
  }

  /** BR-COA-SEC-01 / BR-COA-SEC-03: only Financial_Director/System_Administrator may re-parent. */
  canReparentHierarchy(role: OperatorRole): boolean {
    return role === "Financial_Director" || role === "System_Administrator";
  }

  /** BR-COA-SEC-03 / BR-COA-SEC-04: only Financial_Director/System_Administrator may archive or delete. */
  canDecommissionAccount(role: OperatorRole): boolean {
    return role === "Financial_Director" || role === "System_Administrator";
  }
}

// Stateless — a single shared instance is safe to reuse everywhere.
export const permissionEngine = new PermissionEngine();

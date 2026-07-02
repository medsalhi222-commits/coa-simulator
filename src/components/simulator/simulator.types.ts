import { AccountNode, AccountStatus, AccountType, AuditLogEntry, EventLogEntry } from "../../types";

export type SimulatorActionType = "CREATE" | "REPARENT" | "STATUS_TRANSITION" | "EDIT" | "POSTING";

export type OperatorRole = "GL_Accountant" | "GL_Manager" | "Financial_Director" | "System_Administrator";

export interface SimUser {
  userId: string;
  name: string;
  role: OperatorRole;
}

// Static directory used to populate userId/name whenever the operator role selector changes.
export const OPERATOR_DIRECTORY: Record<OperatorRole, { userId: string; name: string }> = {
  GL_Accountant: { userId: "USR-0043", name: "Lucas Vanhoutte (Accountant)" },
  GL_Manager: { userId: "USR-9948", name: "Genevieve Beaufort (G/L Manager)" },
  Financial_Director: { userId: "USR-1002", name: "Jean-Pierre Blanc (Finance VP)" },
  System_Administrator: { userId: "USR-0001", name: "Administrator (Emergency Bypass)" }
};

export const DEFAULT_SIM_USER: SimUser = {
  userId: OPERATOR_DIRECTORY.GL_Manager.userId,
  name: OPERATOR_DIRECTORY.GL_Manager.name,
  role: "GL_Manager"
};

/** Maps a role selection to its {userId, name, role} SimUser record. */
export function resolveSimUserForRole(role: OperatorRole): SimUser {
  return { userId: OPERATOR_DIRECTORY[role].userId, name: OPERATOR_DIRECTORY[role].name, role };
}

// ---------- Form shapes (one per simulator tab) ----------

export interface CreateAccountFormState {
  code: string;
  name: string;
  type: AccountType;
  status: AccountStatus;
  isPostable: boolean;
  parentId: string;
  currency: string;
  description: string;
  isSystemControlled: boolean;
}

export interface ReparentFormState {
  accountId: string;
  newParentId: string;
  changeReason: string;
}

export interface StatusTransitionFormState {
  accountId: string;
  newStatus: AccountStatus;
  changeReason: string;
}

export interface EditMetadataFormState {
  accountId: string;
  name: string;
  description: string;
  currency: string;
  postingBlocked: boolean;
  changeReason: string;
}

export interface PostingFormState {
  accountId: string;
  amount: string;
  isDebit: boolean;
  currency: string;
}

// ---------- Rule engine output contract ----------

export interface SimResult {
  success: boolean;
  title: string;
  details: string;
  triggeredRules: string[];
  eventsPublished: string[];
  exceptionCode?: string;
}

// Describes exactly what the component should do to its React state after a rule
// runs. Rule functions never call setState directly — they only describe intent —
// so all the validation logic stays pure, synchronous, and independently testable.
export interface RuleMutations {
  accounts?: AccountNode[];
  eventsToPrepend?: EventLogEntry[];
  auditEntriesToPrepend?: AuditLogEntry[];
  resetForm?: boolean;
  clearSelection?: boolean;
}

export interface RuleOutcome {
  simResult: SimResult;
  mutations?: RuleMutations;
}

// ---------- Form defaults (mirrors the original useState initializers) ----------

export const DEFAULT_CREATE_FORM: CreateAccountFormState = {
  code: "",
  name: "",
  type: "Expense",
  status: "Draft",
  isPostable: true,
  parentId: "",
  currency: "ANY",
  description: "",
  isSystemControlled: false
};

export const DEFAULT_REPARENT_FORM: ReparentFormState = {
  accountId: "",
  newParentId: "",
  changeReason: ""
};

export const DEFAULT_STATUS_FORM: StatusTransitionFormState = {
  accountId: "",
  newStatus: "Active",
  changeReason: ""
};

export const DEFAULT_POST_FORM: PostingFormState = {
  accountId: "",
  amount: "1000",
  isDebit: true,
  currency: "EUR"
};

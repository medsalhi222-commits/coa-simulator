// NOTE: This is a stub of your existing `src/types.ts`, reconstructed from how the
// original InteractiveSimulator.tsx used these types. If your real file differs,
// keep using your real one — the refactored modules just need the same shapes.

export type AccountType = "Asset" | "Liability" | "Equity" | "Revenue" | "Expense";

export type AccountStatus = "Draft" | "Active" | "Suspended" | "Archived" | "Deleted";

export interface AccountNode {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  status: AccountStatus;
  isPostable: boolean;
  parentId: string | null;
  currency: string;
  isSystemControlled: boolean;
  postingBlocked?: boolean;
  balance: number;
  version: number;
  description?: string;
}

export interface EventLogEntry {
  id: string;
  timestamp: string;
  eventName: string;
  triggerSource: string;
  payload: Record<string, unknown>;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: "CREATE" | "REPARENT" | "STATUS_TRANSITION" | "UPDATE" | "POST_TRANSACTION";
  accountCode: string;
  user: string;
  role: string;
  changeReason?: string;
  details: string;
  version: number;
}

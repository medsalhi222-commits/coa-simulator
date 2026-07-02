import { useState } from "react";
import InteractiveSimulator from "./components/InteractiveSimulator";
import { AccountNode, AuditLogEntry, EventLogEntry } from "./types";

// Seed data purely for the app shell to have something to render — not a
// business feature, just enough state for InteractiveSimulator (a controlled
// component) to be exercised end to end.
const SEED_ACCOUNTS: AccountNode[] = [
  {
    id: "act-100000",
    code: "100000",
    name: "Assets",
    type: "Asset",
    status: "Active",
    isPostable: false,
    parentId: null,
    currency: "ANY",
    isSystemControlled: false,
    postingBlocked: false,
    balance: 0,
    version: 1,
    description: "Root asset header"
  },
  {
    id: "act-100100",
    code: "100100",
    name: "Cash and Equivalents",
    type: "Asset",
    status: "Active",
    isPostable: true,
    parentId: "act-100000",
    currency: "EUR",
    isSystemControlled: false,
    postingBlocked: false,
    balance: 0,
    version: 1,
    description: "Operating cash account"
  },
  {
    id: "act-600000",
    code: "600000",
    name: "Operating Expenses",
    type: "Expense",
    status: "Active",
    isPostable: true,
    parentId: null,
    currency: "ANY",
    isSystemControlled: false,
    postingBlocked: false,
    balance: 0,
    version: 1,
    description: "General operating expenses"
  }
];

export default function App() {
  const [accounts, setAccounts] = useState<AccountNode[]>(SEED_ACCOUNTS);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);
  const [eventLog, setEventLog] = useState<EventLogEntry[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<AccountNode | null>(null);

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-4">
        <header>
          <h1 className="text-lg font-bold text-slate-900">FinMate — Chart of Accounts Simulator</h1>
          <p className="text-xs text-slate-500">
            No tree-view component was included in the codebase provided for this refactor; the picker below is a
            minimal stand-in so account selection can be exercised.
          </p>
        </header>

        <div className="flex flex-wrap gap-2">
          {accounts.map((acc) => (
            <button
              key={acc.id}
              type="button"
              onClick={() => setSelectedAccount(acc)}
              className={`px-2.5 py-1 text-xs font-mono rounded border ${
                selectedAccount?.id === acc.id
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
              }`}
            >
              [{acc.code}] {acc.name}
            </button>
          ))}
        </div>

        <InteractiveSimulator
          accounts={accounts}
          setAccounts={setAccounts}
          auditLog={auditLog}
          setAuditLog={setAuditLog}
          eventLog={eventLog}
          setEventLog={setEventLog}
          selectedAccount={selectedAccount}
          setSelectedAccount={setSelectedAccount}
        />
      </div>
    </div>
  );
}

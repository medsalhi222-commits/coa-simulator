import { FileText } from "lucide-react";
import React from "react";
import { AccountNode, AccountStatus } from "../../../../types";
import { StatusTransitionFormState } from "../../simulator.types";

interface StatusTransitionFormProps {
  form: StatusTransitionFormState;
  setForm: (form: StatusTransitionFormState) => void;
  accounts: AccountNode[];
}

export default function StatusTransitionForm({ form, setForm, accounts }: StatusTransitionFormProps) {
  return (
    <div className="space-y-3 text-xs">
      <h4 className="font-bold text-slate-800 flex items-center gap-1">
        <FileText className="w-4 h-4 text-slate-700" /> TRANSITION ACCOUNTS STATE LIFECYCLE
      </h4>
      <p className="text-slate-500">
        Evaluates status progression paths, soft deletes (requires zero postings), and G/L archiving balance clearance
        policies.
      </p>

      <div>
        <label className="block text-slate-700 font-semibold mb-1 font-mono">Target G/L Account Node *</label>
        <select
          id="input-status-target"
          value={form.accountId}
          onChange={(e) => {
            const acc = accounts.find((a) => a.id === e.target.value);
            setForm({
              ...form,
              accountId: e.target.value,
              newStatus: acc ? acc.status : "Active"
            });
          }}
          className="w-full px-3 py-2 border border-slate-200 rounded text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none"
        >
          <option value="">-- Click on standard tree node above or select here --</option>
          {accounts.map((acc) => (
            <option key={acc.id} value={acc.id}>
              [{acc.code}] {acc.name} (Current: {acc.status}, Bal: {acc.balance})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-slate-700 font-semibold mb-1 font-mono">Proposed Target Status *</label>
        <select
          id="input-status-new"
          value={form.newStatus}
          onChange={(e) => setForm({ ...form, newStatus: e.target.value as AccountStatus })}
          className="w-full px-3 py-2 border border-slate-200 rounded text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none font-bold text-slate-900"
        >
          <option value="Draft">Draft (In Design, non-postable)</option>
          <option value="Active">Active (Live in general ledger)</option>
          <option value="Suspended">Suspended (Temporarily frozen, locks balances)</option>
          <option value="Archived">Archived (Decommissioned, reads-only, locks balance to 0.00)</option>
          <option value="Deleted">Deleted (Soft Delete, removes from active list)</option>
        </select>
      </div>

      <div>
        <label className="block text-slate-700 font-semibold mb-1">
          Reason for Master Data Modification * (Min 15 chars)
        </label>
        <textarea
          id="input-status-reason"
          value={form.changeReason}
          onChange={(e) => setForm({ ...form, changeReason: e.target.value })}
          rows={2}
          placeholder="Enter transition details for external accounting auditors..."
          className="w-full px-3 py-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none"
        />
        <span className="text-[10px] text-slate-400 font-mono">Length: {form.changeReason.length} characters (Need 15)</span>
      </div>
    </div>
  );
}

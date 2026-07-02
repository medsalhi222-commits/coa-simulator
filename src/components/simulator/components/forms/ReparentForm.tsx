import { FileText } from "lucide-react";
import React from "react";
import { AccountNode } from "../../../../types";
import { ReparentFormState } from "../../simulator.types";

interface ReparentFormProps {
  form: ReparentFormState;
  setForm: (form: ReparentFormState) => void;
  accounts: AccountNode[];
}

export default function ReparentForm({ form, setForm, accounts }: ReparentFormProps) {
  return (
    <div className="space-y-3 text-xs">
      <h4 className="font-bold text-slate-800 flex items-center gap-1">
        <FileText className="w-4 h-4 text-slate-700" /> HIERARCHY SHIFT ENGINE (RE-PARENTING)
      </h4>
      <p className="text-slate-500">
        Simulate moving a sub-tree node within the chart. Evaluates circular loops, level depth caps, and category
        homogeneity constraints.
      </p>

      <div>
        <label className="block text-slate-700 font-semibold mb-1 font-mono">Select Account to Re-Locate *</label>
        <select
          id="input-reparent-target"
          value={form.accountId}
          onChange={(e) => setForm({ ...form, accountId: e.target.value })}
          className="w-full px-3 py-2 border border-slate-200 rounded text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none"
        >
          <option value="">-- Click on standard tree node above or select here --</option>
          {accounts.map((acc) => (
            <option key={acc.id} value={acc.id}>
              [{acc.code}] {acc.name} (Type: {acc.type})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-slate-700 font-semibold mb-1 font-mono">Select New Parent Node *</label>
        <select
          id="input-reparent-parent"
          value={form.newParentId}
          onChange={(e) => setForm({ ...form, newParentId: e.target.value })}
          className="w-full px-3 py-2 border border-slate-200 rounded text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none"
        >
          <option value="">No Parent (Promote to Root Level)</option>
          {accounts
            .filter((a) => a.id !== form.accountId)
            .map((acc) => (
              <option key={acc.id} value={acc.id}>
                [{acc.code}] {acc.name} (Type: {acc.type})
              </option>
            ))}
        </select>
      </div>

      <div>
        <label className="block text-slate-700 font-semibold mb-1">
          Reason for Master Data Modification * (Min 15 chars)
        </label>
        <textarea
          id="input-reparent-reason"
          value={form.changeReason}
          onChange={(e) => setForm({ ...form, changeReason: e.target.value })}
          rows={2}
          placeholder="Explain structural movement for immutable compliance log..."
          className="w-full px-3 py-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none"
        />
        <span className="text-[10px] text-slate-400 font-mono">Length: {form.changeReason.length} characters (Need 15)</span>
      </div>
    </div>
  );
}

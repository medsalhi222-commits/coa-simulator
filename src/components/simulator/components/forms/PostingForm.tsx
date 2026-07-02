import { Play } from "lucide-react";
import React from "react";
import { AccountNode } from "../../../../types";
import { PostingFormState } from "../../simulator.types";

interface PostingFormProps {
  form: PostingFormState;
  setForm: (form: PostingFormState) => void;
  accounts: AccountNode[];
}

export default function PostingForm({ form, setForm, accounts }: PostingFormProps) {
  return (
    <div className="space-y-3 text-xs">
      <h4 className="font-bold text-slate-800 flex items-center gap-1">
        <Play className="w-4 h-4 text-slate-700 animate-pulse" /> SIMULATE GENERAL JOURNAL ENTRY POSTING
      </h4>
      <p className="text-slate-500">
        Post debit/credit transaction increments against active accounts. Triggers status locks, header blocking,
        system-controlled blocks, and currency matching rules.
      </p>

      <div>
        <label className="block text-slate-700 font-semibold mb-1 font-mono">Select Target Posting G/L *</label>
        <select
          id="input-post-target"
          value={form.accountId}
          onChange={(e) => setForm({ ...form, accountId: e.target.value })}
          className="w-full px-3 py-2 border border-slate-200 rounded text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none"
        >
          <option value="">-- Click on standard tree node above or select here --</option>
          {accounts.map((acc) => (
            <option key={acc.id} value={acc.id}>
              [{acc.code}] {acc.name} (IsPostable: {acc.isPostable ? "YES" : "NO Summary Header"}, Currency: {acc.currency})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-slate-700 font-semibold mb-1">Value Amount *</label>
          <input
            type="number"
            id="input-post-amount"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none font-mono"
            min="1"
          />
        </div>
        <div>
          <label className="block text-slate-700 font-semibold mb-1">Entry Side</label>
          <select
            id="input-post-debit"
            value={form.isDebit ? "true" : "false"}
            onChange={(e) => setForm({ ...form, isDebit: e.target.value === "true" })}
            className="w-full px-3 py-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none font-bold"
          >
            <option value="true">Debit (+ Sign rollup)</option>
            <option value="false">Credit (- Sign rollup)</option>
          </select>
        </div>
        <div>
          <label className="block text-slate-700 font-semibold mb-1">Transaction ISO Currency</label>
          <select
            id="input-post-currency"
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none"
          >
            <option value="EUR">EUR (Eurozone standard)</option>
            <option value="USD">USD (US Dollar standard)</option>
            <option value="GBP">GBP (British Sterling)</option>
            <option value="JPY">JPY (Japanese Yen)</option>
          </select>
        </div>
      </div>
    </div>
  );
}

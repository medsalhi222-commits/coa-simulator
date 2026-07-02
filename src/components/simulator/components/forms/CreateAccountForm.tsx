import { Plus } from "lucide-react";
import React from "react";
import { AccountNode, AccountStatus, AccountType } from "../../../../types";
import { CreateAccountFormState } from "../../simulator.types";

interface CreateAccountFormProps {
  form: CreateAccountFormState;
  setForm: (form: CreateAccountFormState) => void;
  accounts: AccountNode[];
}

export default function CreateAccountForm({ form, setForm, accounts }: CreateAccountFormProps) {
  return (
    <div className="space-y-3 text-xs">
      <h4 className="font-bold text-slate-800 flex items-center gap-1">
        <Plus className="w-4 h-4 text-slate-700" /> REGISTER NEW GENERAL LEDGER NODE
      </h4>
      <p className="text-slate-500">
        Submit parameters to evaluate account creation against formatting, unique key, sibling, and parent validation rules.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-slate-700 font-semibold mb-1">Account Code *</label>
          <input
            type="text"
            id="input-create-code"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            placeholder="e.g. 500200"
            className="w-full px-3 py-2 border border-slate-200 rounded font-mono text-xs focus:ring-1 focus:ring-blue-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-slate-700 font-semibold mb-1">Account Name *</label>
          <input
            type="text"
            id="input-create-name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Travel & Lodging Expenses"
            className="w-full px-3 py-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-slate-700 font-semibold mb-1">Account Type *</label>
          <select
            id="input-create-type"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as AccountType })}
            className="w-full px-3 py-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none"
          >
            <option value="Asset">Asset (Debit balance rollup)</option>
            <option value="Liability">Liability (Credit balance rollup)</option>
            <option value="Equity">Equity (Capital and earnings balance)</option>
            <option value="Revenue">Revenue (Earnings stream)</option>
            <option value="Expense">Expense (Operational expenditures)</option>
          </select>
        </div>
        <div>
          <label className="block text-slate-700 font-semibold mb-1">Initial Status</label>
          <select
            id="input-create-status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as AccountStatus })}
            className="w-full px-3 py-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none"
          >
            <option value="Draft">Draft (Under construction)</option>
            <option value="Active">Active (Publish live to ledger)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-slate-700 font-semibold mb-1">Structure Level (Parent Node)</label>
          <select
            id="input-create-parent"
            value={form.parentId}
            onChange={(e) => setForm({ ...form, parentId: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded font-mono text-xs focus:ring-1 focus:ring-blue-500 outline-none"
          >
            <option value="">No Parent (Root Header Level)</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                [{acc.code}] {acc.name} ({acc.type})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-slate-700 font-semibold mb-1">Designated Posting Currency</label>
          <select
            id="input-create-currency"
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none font-mono"
          >
            <option value="ANY">ANY (Multi-currency Enabled)</option>
            <option value="EUR">EUR (Company Base functional)</option>
            <option value="USD">USD (Foreign Denominated Bank/Asset)</option>
            <option value="GBP">GBP (Foreign Operations)</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-6 py-1 bg-slate-50/50 p-2 rounded border border-slate-100">
        <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            id="input-create-ispostable"
            checked={form.isPostable}
            onChange={(e) => setForm({ ...form, isPostable: e.target.checked })}
            className="rounded text-blue-600 focus:ring-blue-500"
          />
          <span>Is Postable Leaf Account</span>
        </label>
        <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            id="input-create-is-system"
            checked={form.isSystemControlled}
            onChange={(e) => setForm({ ...form, isSystemControlled: e.target.checked })}
            className="rounded text-blue-600 focus:ring-blue-500"
          />
          <span>System Controlled (Subledger AP/AR lock)</span>
        </label>
      </div>

      <div>
        <label className="block text-slate-700 font-semibold mb-1">Description</label>
        <textarea
          id="input-create-desc"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={2}
          placeholder="Operational accounting description for audit logs..."
          className="w-full px-3 py-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none"
        />
      </div>
    </div>
  );
}

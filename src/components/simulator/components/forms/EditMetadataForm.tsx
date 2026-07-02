import { FileText } from "lucide-react";
import React from "react";
import { AccountNode } from "../../../../types";
import { EditMetadataFormState } from "../../simulator.types";

interface EditMetadataFormProps {
  form: EditMetadataFormState;
  setForm: (form: EditMetadataFormState) => void;
  accounts: AccountNode[];
}

export default function EditMetadataForm({ form, setForm, accounts }: EditMetadataFormProps) {
  return (
    <div className="space-y-3 text-xs">
      <h4 className="font-bold text-slate-800 flex items-center gap-1">
        <FileText className="w-4 h-4 text-slate-700" /> OPERATING METADATA ADJUSTMENTS
      </h4>
      <p className="text-slate-500">
        Update descriptive fields, assign specific currency restrictions, or toggle active posting block status.
      </p>

      <div>
        <label className="block text-slate-700 font-semibold mb-1 font-mono">Select Target G/L Account *</label>
        <select
          id="input-edit-target"
          value={form.accountId}
          onChange={(e) => {
            const acc = accounts.find((a) => a.id === e.target.value);
            if (acc) {
              setForm({
                accountId: acc.id,
                name: acc.name,
                description: acc.description || "",
                currency: acc.currency,
                postingBlocked: !!acc.postingBlocked,
                changeReason: ""
              });
            }
          }}
          className="w-full px-3 py-2 border border-slate-200 rounded text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none"
        >
          <option value="">-- Click on standard tree node above or select here --</option>
          {accounts.map((acc) => (
            <option key={acc.id} value={acc.id}>
              [{acc.code}] {acc.name} ({acc.status})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-slate-700 font-semibold mb-1">Account Label / Name *</label>
          <input
            type="text"
            id="input-edit-name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-slate-700 font-semibold mb-1">Functional Currency</label>
          <select
            id="input-edit-currency"
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded text-xs font-mono focus:ring-1 focus:ring-blue-500 outline-none"
          >
            <option value="ANY">ANY (Multi-currency Enabled)</option>
            <option value="EUR">EUR (Company functional base)</option>
            <option value="USD">USD (Foreign Denominated Bank/Asset)</option>
            <option value="GBP">GBP (Foreign Operations)</option>
          </select>
        </div>
      </div>

      <div className="py-2.5 px-3 bg-slate-50 border border-slate-100 rounded">
        <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            id="input-edit-postingblocked"
            checked={form.postingBlocked}
            onChange={(e) => setForm({ ...form, postingBlocked: e.target.checked })}
            className="rounded text-blue-600 focus:ring-blue-500"
          />
          <div>
            <span>Toggle Temporary Posting Block (XSPEB Lock)</span>
            <p className="text-[10px] text-slate-400 font-normal">
              If active, prevents posting entries while leaving the account and its historical structures live.
            </p>
          </div>
        </label>
      </div>

      <div>
        <label className="block text-slate-700 font-semibold mb-1">Account Description</label>
        <textarea
          id="input-edit-description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={2}
          className="w-full px-3 py-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none"
        />
      </div>

      <div>
        <label className="block text-slate-700 font-semibold mb-1">
          Reason for Master Data Modification * (Min 15 chars)
        </label>
        <textarea
          id="input-edit-reason"
          value={form.changeReason}
          onChange={(e) => setForm({ ...form, changeReason: e.target.value })}
          rows={2}
          placeholder="Document modifications for external accounting auditors..."
          className="w-full px-3 py-2 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none"
        />
        <span className="text-[10px] text-slate-400 font-mono">Length: {form.changeReason.length} characters (Need 15)</span>
      </div>
    </div>
  );
}

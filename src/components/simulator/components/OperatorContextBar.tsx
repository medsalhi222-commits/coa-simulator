import { Radio, User } from "lucide-react";
import React from "react";
import { OperatorRole, SimUser } from "../simulator.types";

interface OperatorContextBarProps {
  simUser: SimUser;
  onChangeRole: (role: OperatorRole) => void;
}

export default function OperatorContextBar({ simUser, onChangeRole }: OperatorContextBarProps) {
  return (
    <div className="bg-slate-900 border-b border-slate-800 py-3.5 px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-white">
      <div className="flex items-center gap-2">
        <Radio className="w-5 h-5 text-blue-400 animate-pulse" />
        <div>
          <h3 className="font-semibold text-sm tracking-wide uppercase">Interactive COA Validation Engine</h3>
          <p className="text-[11px] text-slate-400 font-mono">Simulate master data movements against specified rules.</p>
        </div>
      </div>

      <div className="flex items-center gap-3 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono">
        <User className="w-4 h-4 text-slate-400 shrink-0" />
        <span className="text-slate-300">Operator:</span>
        <select
          id="operator-role-select"
          value={simUser.role}
          onChange={(e) => onChangeRole(e.target.value as OperatorRole)}
          className="bg-transparent text-blue-300 border-none outline-none font-bold cursor-pointer hover:text-white"
        >
          <option value="GL_Accountant">GL_Accountant (Lowest Tier)</option>
          <option value="GL_Manager">GL_Manager (Operational Tier)</option>
          <option value="Financial_Director">Financial_Director (Executive Tier)</option>
          <option value="System_Administrator">System_Administrator (Admin Tier)</option>
        </select>
      </div>
    </div>
  );
}

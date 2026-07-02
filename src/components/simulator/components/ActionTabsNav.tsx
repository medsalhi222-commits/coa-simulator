import React from "react";
import { SimulatorActionType } from "../simulator.types";

const TAB_ORDER: SimulatorActionType[] = ["CREATE", "REPARENT", "STATUS_TRANSITION", "EDIT", "POSTING"];

const TAB_LABELS: Record<SimulatorActionType, string> = {
  CREATE: "1. Create Account",
  REPARENT: "2. Re-Parent Hierarchy",
  STATUS_TRANSITION: "3. Shift Status",
  EDIT: "4. Edit Properties",
  POSTING: "5. Simulate Posting"
};

interface ActionTabsNavProps {
  activeTab: SimulatorActionType;
  onSelectTab: (tab: SimulatorActionType) => void;
}

export default function ActionTabsNav({ activeTab, onSelectTab }: ActionTabsNavProps) {
  return (
    <div className="bg-slate-50 border-b border-slate-200 flex overflow-x-auto whitespace-nowrap p-1 gap-1">
      {TAB_ORDER.map((tab) => (
        <button
          key={tab}
          id={`tab-btn-${tab}`}
          type="button"
          onClick={() => onSelectTab(tab)}
          className={`px-3 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeTab === tab ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900 hover:bg-slate-200"
          }`}
        >
          {TAB_LABELS[tab]}
        </button>
      ))}
    </div>
  );
}

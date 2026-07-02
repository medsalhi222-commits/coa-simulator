import { Activity, Play, RotateCcw } from "lucide-react";
import React, { useEffect, useState } from "react";
import { AccountNode, AuditLogEntry, EventLogEntry } from "../types";

import ActionTabsNav from "./simulator/components/ActionTabsNav";
import OperatorContextBar from "./simulator/components/OperatorContextBar";
import ResultPanel from "./simulator/components/ResultPanel";
import CreateAccountForm from "./simulator/components/forms/CreateAccountForm";
import ReparentForm from "./simulator/components/forms/ReparentForm";
import StatusTransitionForm from "./simulator/components/forms/StatusTransitionForm";
import EditMetadataForm from "./simulator/components/forms/EditMetadataForm";
import PostingForm from "./simulator/components/forms/PostingForm";

import {
  runCreateAccountRule,
  runEditMetadataRule,
  runPostingRule,
  runReparentRule,
  runStatusTransitionRule
} from "./simulator/domain/engine";

import {
  DEFAULT_CREATE_FORM,
  DEFAULT_POST_FORM,
  DEFAULT_REPARENT_FORM,
  DEFAULT_SIM_USER,
  DEFAULT_STATUS_FORM,
  resolveSimUserForRole,
  RuleOutcome,
  SimResult,
  SimulatorActionType
} from "./simulator/simulator.types";
import { getSystemTimestamp } from "./simulator/utils/system";

interface InteractiveSimulatorProps {
  accounts: AccountNode[];
  setAccounts: React.Dispatch<React.SetStateAction<AccountNode[]>>;
  auditLog: AuditLogEntry[];
  setAuditLog: React.Dispatch<React.SetStateAction<AuditLogEntry[]>>;
  eventLog: EventLogEntry[];
  setEventLog: React.Dispatch<React.SetStateAction<EventLogEntry[]>>;
  selectedAccount: AccountNode | null;
  setSelectedAccount: (account: AccountNode | null) => void;
}

export default function InteractiveSimulator({
  accounts,
  setAccounts,
  auditLog: _auditLog,
  setAuditLog,
  eventLog: _eventLog,
  setEventLog,
  selectedAccount,
  setSelectedAccount
}: InteractiveSimulatorProps) {
  const [activeTab, setActiveTab] = useState<SimulatorActionType>("CREATE");
  const [simUser, setSimUser] = useState(DEFAULT_SIM_USER);

  const [createForm, setCreateForm] = useState(DEFAULT_CREATE_FORM);
  const [reparentForm, setReparentForm] = useState(DEFAULT_REPARENT_FORM);
  const [statusForm, setStatusForm] = useState(DEFAULT_STATUS_FORM);
  const [editForm, setEditForm] = useState({
    accountId: "",
    name: "",
    description: "",
    currency: "ANY",
    postingBlocked: false,
    changeReason: ""
  });
  const [postForm, setPostForm] = useState(DEFAULT_POST_FORM);

  const [simResult, setSimResult] = useState<SimResult | null>(null);

  // Sync selected account from tree view into forms (unchanged from original)
  useEffect(() => {
    if (selectedAccount) {
      setReparentForm((prev) => ({ ...prev, accountId: selectedAccount.id }));
      setStatusForm((prev) => ({ ...prev, accountId: selectedAccount.id, newStatus: selectedAccount.status }));
      setEditForm({
        accountId: selectedAccount.id,
        name: selectedAccount.name,
        description: selectedAccount.description || "",
        currency: selectedAccount.currency,
        postingBlocked: !!selectedAccount.postingBlocked,
        changeReason: ""
      });
      setPostForm((prev) => ({ ...prev, accountId: selectedAccount.id }));
    }
  }, [selectedAccount]);

  const applyOutcome = (outcome: RuleOutcome) => {
    setSimResult(outcome.simResult);

    const mutations = outcome.mutations;
    if (!mutations) return;

    if (mutations.accounts) setAccounts(mutations.accounts);

    if (mutations.eventsToPrepend && mutations.eventsToPrepend.length > 0) {
      const newEvents = mutations.eventsToPrepend;
      setEventLog((prev) => [...newEvents, ...prev]);
    }

    if (mutations.auditEntriesToPrepend && mutations.auditEntriesToPrepend.length > 0) {
      const newAudit = mutations.auditEntriesToPrepend;
      setAuditLog((prev) => [...newAudit, ...prev]);
    }

    if (mutations.clearSelection) setSelectedAccount(null);

    if (mutations.resetForm) {
      if (activeTab === "CREATE") setCreateForm(DEFAULT_CREATE_FORM);
      if (activeTab === "REPARENT") setReparentForm(DEFAULT_REPARENT_FORM);
      if (activeTab === "STATUS_TRANSITION") setStatusForm(DEFAULT_STATUS_FORM);
      // EDIT and POSTING never set resetForm — matches the original, which never
      // resets editForm/postForm on success.
    }
  };

  const handleSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    setSimResult(null);

    const timestamp = getSystemTimestamp();

    let outcome: RuleOutcome | null = null;
    if (activeTab === "CREATE") {
      outcome = runCreateAccountRule(accounts, createForm, simUser, timestamp);
    } else if (activeTab === "REPARENT") {
      outcome = runReparentRule(accounts, reparentForm, simUser, timestamp);
    } else if (activeTab === "STATUS_TRANSITION") {
      outcome = runStatusTransitionRule(accounts, statusForm, simUser, timestamp);
    } else if (activeTab === "EDIT") {
      outcome = runEditMetadataRule(accounts, editForm, simUser, timestamp);
    } else if (activeTab === "POSTING") {
      outcome = runPostingRule(accounts, postForm, simUser, timestamp);
    }

    if (outcome) applyOutcome(outcome);
  };

  const handleResetSimulator = () => {
    if (window.confirm("Restore Chart of Accounts to initial workspace standard? This clears custom nodes and logs.")) {
      window.location.reload();
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
      <OperatorContextBar simUser={simUser} onChangeRole={(role) => setSimUser(resolveSimUserForRole(role))} />

      <ActionTabsNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setSimResult(null);
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 flex-1">
        <form onSubmit={handleSimulate} className="p-4 lg:col-span-7 space-y-4">
          {selectedAccount && (
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 flex items-start gap-2 text-blue-900 text-xs">
              <Activity className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Contextual Account Targeted:</span> G/L{" "}
                <span className="font-mono font-bold bg-blue-100 px-1 py-0.5 rounded text-blue-800">{selectedAccount.code}</span> —{" "}
                {selectedAccount.name}
                <p className="text-[10px] text-blue-700 mt-0.5">Forms below are populated automatically with this node&apos;s reference.</p>
              </div>
            </div>
          )}

          {activeTab === "CREATE" && <CreateAccountForm form={createForm} setForm={setCreateForm} accounts={accounts} />}
          {activeTab === "REPARENT" && <ReparentForm form={reparentForm} setForm={setReparentForm} accounts={accounts} />}
          {activeTab === "STATUS_TRANSITION" && (
            <StatusTransitionForm form={statusForm} setForm={setStatusForm} accounts={accounts} />
          )}
          {activeTab === "EDIT" && <EditMetadataForm form={editForm} setForm={setEditForm} accounts={accounts} />}
          {activeTab === "POSTING" && <PostingForm form={postForm} setForm={setPostForm} accounts={accounts} />}

          <div className="flex items-center justify-between border-t border-slate-100 pt-3.5">
            <button
              id="reset-simulation-btn"
              type="button"
              onClick={handleResetSimulator}
              className="px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 border border-rose-200 rounded font-medium transition flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Database Workspace
            </button>

            <button
              id="submit-simulate-btn"
              type="submit"
              className="px-4 py-2 text-xs text-white bg-slate-900 hover:bg-slate-800 font-bold rounded-lg transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" /> Run Rule Validator
            </button>
          </div>
        </form>

        <ResultPanel simResult={simResult} simUser={simUser} />
      </div>
    </div>
  );
}

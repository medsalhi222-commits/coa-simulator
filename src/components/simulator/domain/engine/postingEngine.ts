import { AccountNode, AuditLogEntry } from "../../../../types";
import { PostingFormState, RuleOutcome, SimUser } from "../../simulator.types";
import { generateLogId, generateTransactionId } from "../../utils/system";
import { runValidationChain, toSimResult } from "../validation/Result";
import {
  validateAccountIsActive,
  validateCurrencyMatches,
  validateIsPostable,
  validateNotPostingBlocked,
  validateNotSystemControlled,
  validateTargetExists
} from "../validation/postingValidators";

export function runPostingRule(
  accounts: AccountNode[],
  payload: PostingFormState,
  simUser: SimUser,
  timestamp: string
): RuleOutcome {
  const targetAcc = accounts.find((a) => a.id === payload.accountId);

  const targetExistsFailure = validateTargetExists(targetAcc);
  if (targetExistsFailure) {
    return { simResult: toSimResult(targetExistsFailure) };
  }
  const target = targetAcc as AccountNode;

  const failure = runValidationChain([
    () => validateAccountIsActive(target),
    () => validateNotPostingBlocked(target),
    () => validateIsPostable(target),
    () => validateNotSystemControlled(target),
    () => validateCurrencyMatches(target, payload.currency)
  ]);

  if (failure) {
    return { simResult: toSimResult(failure) };
  }

  // All checks passed! Simulate Balance Amendment
  const numericAmount = parseFloat(payload.amount);
  const sign = payload.isDebit ? 1 : -1;
  const delta = numericAmount * sign;

  const updatedAccounts = accounts.map((acc) => {
    if (acc.id === target.id) {
      return { ...acc, balance: (acc.balance || 0) + delta };
    }

    // Roll the delta up into every ancestor of the target so summary headers
    // reflect the posting immediately, matching the original in-memory rollup.
    let shouldRollup = false;
    let currentParentId = target.parentId;
    while (currentParentId) {
      if (acc.id === currentParentId) {
        shouldRollup = true;
        break;
      }
      const p = accounts.find((x) => x.id === currentParentId);
      currentParentId = p ? p.parentId : null;
    }

    if (shouldRollup) {
      return { ...acc, balance: (acc.balance || 0) + delta };
    }
    return acc;
  });

  const mockTransactionId = generateTransactionId();

  const auditEntry: AuditLogEntry = {
    id: generateLogId("aud"),
    timestamp,
    action: "POST_TRANSACTION",
    accountCode: target.code,
    user: simUser.name,
    role: simUser.role,
    details: `Simulated posting of ${payload.isDebit ? "Debit" : "Credit"} transaction ${mockTransactionId} for ${payload.amount} ${payload.currency} onto G/L ${target.code}.`,
    version: target.version || 1
  };

  return {
    simResult: {
      success: true,
      title: "LEDGER ENTRY COMPOSING SUCCESSFUL",
      details: `General Ledger Journal line successfully registered! Recorded value: ${payload.isDebit ? "" : "-"}${payload.amount} ${payload.currency}. Structural balances recalculated immediately.`,
      triggeredRules: [
        "BR-COA-PST-04 Manual Entitlement Verified",
        "BR-COA-CON-04 Status Operational Compliance Verified",
        "BR-COA-CUR-02 Currency Masking Matched"
      ],
      eventsPublished: []
    },
    mutations: {
      accounts: updatedAccounts,
      auditEntriesToPrepend: [auditEntry]
      // No events, no form reset, no selection clear — matches the original.
    }
  };
}

import { AccountNode, AuditLogEntry } from "../../../../types";
import { EditMetadataFormState, RuleOutcome, SimUser } from "../../simulator.types";
import { generateLogId } from "../../utils/system";
import { EventBus } from "../events/EventBus";
import { runValidationChain, toSimResult } from "../validation/Result";
import {
  validateEditChangeReason,
  validateNotArchived,
  validateProtectedCurrencyUnchanged,
  validateTargetExists
} from "../validation/editMetadataValidators";

export function runEditMetadataRule(
  accounts: AccountNode[],
  payload: EditMetadataFormState,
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
    () => validateEditChangeReason(target.status, payload.changeReason),
    () => validateNotArchived(target.status),
    () => validateProtectedCurrencyUnchanged(target.isSystemControlled, target.currency, payload.currency, target.code)
  ]);

  if (failure) {
    return { simResult: toSimResult(failure) };
  }

  // Save Updates
  const updatedAccounts = accounts.map((acc) =>
    acc.id === target.id
      ? {
          ...acc,
          name: payload.name.trim(),
          description: payload.description.trim(),
          currency: payload.currency,
          postingBlocked: payload.postingBlocked,
          version: (acc.version || 1) + 1
        }
      : acc
  );

  const bus = new EventBus();
  bus.publish(
    {
      idPrefix: "evt-upd",
      eventName: "AccountUpdated",
      triggerSource: "MasterDataService.UpdateMetadata",
      payload: {
        AccountID: target.id,
        AccountCode: target.code,
        ModifiedFields: {
          name: { old: target.name, new: payload.name },
          currency: { old: target.currency, new: payload.currency },
          postingBlocked: { old: !!target.postingBlocked, new: payload.postingBlocked }
        },
        Version: (target.version || 1) + 1,
        UpdatedBy: simUser.userId,
        ChangeReason: payload.changeReason
      }
    },
    timestamp
  );

  const auditEntry: AuditLogEntry = {
    id: generateLogId("aud"),
    timestamp,
    action: "UPDATE",
    accountCode: target.code,
    user: simUser.name,
    role: simUser.role,
    changeReason: payload.changeReason,
    details: `Updated metadata for G/L ${target.code}. Currency: ${payload.currency}, Blocked: ${payload.postingBlocked}.`,
    version: (target.version || 1) + 1
  };

  return {
    simResult: {
      success: true,
      title: "METADATA COMMIT CONFIRMED",
      details: `Successfully committed property updates on G/L G/L '${target.code}'. Dynamic version incremented to V${(target.version || 1) + 1}.`,
      triggeredRules: [
        "BR-COA-CRE-01 Metadata Standard Validation",
        "BR-COA-AUD-03 Justification Verified",
        "BR-COA-CON-05 Immutability Guard Checked"
      ],
      eventsPublished: bus.publishedNames
    },
    mutations: {
      accounts: updatedAccounts,
      eventsToPrepend: bus.toLogPrepend(),
      auditEntriesToPrepend: [auditEntry],
      clearSelection: true
      // resetForm intentionally omitted — the original never resets editForm on success.
    }
  };
}

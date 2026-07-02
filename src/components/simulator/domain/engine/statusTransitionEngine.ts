import { AccountNode, AuditLogEntry } from "../../../../types";
import { RuleOutcome, SimUser, StatusTransitionFormState } from "../../simulator.types";
import { generateLogId } from "../../utils/system";
import { permissionEngine } from "../permissions/PermissionEngine";
import { EventBus } from "../events/EventBus";
import { runValidationChain, toSimResult } from "../validation/Result";
import {
  validateArchiveRequiresZeroBalance,
  validateDecommissionPermission,
  validateDeleteHasNoActiveChildren,
  validateDeleteRequiresZeroBalance,
  validateStatusActuallyChanges,
  validateStatusChangeReason,
  validateTargetExists,
  validateTransitionIsLegal
} from "../validation/statusTransitionValidators";

export function runStatusTransitionRule(
  accounts: AccountNode[],
  payload: StatusTransitionFormState,
  simUser: SimUser,
  timestamp: string
): RuleOutcome {
  const targetAcc = accounts.find((a) => a.id === payload.accountId);

  const targetExistsFailure = validateTargetExists(targetAcc);
  if (targetExistsFailure) {
    return { simResult: toSimResult(targetExistsFailure) };
  }
  const target = targetAcc as AccountNode;

  const oldStatus = target.status;
  const newStatus = payload.newStatus;

  const failure = runValidationChain([
    () => validateStatusActuallyChanges(oldStatus, newStatus),
    () => validateStatusChangeReason(oldStatus, payload.changeReason),
    () => validateTransitionIsLegal(oldStatus, newStatus),
    () => validateDeleteRequiresZeroBalance(newStatus, target),
    () => validateDeleteHasNoActiveChildren(accounts, newStatus, target),
    () => validateArchiveRequiresZeroBalance(newStatus, target),
    () => validateDecommissionPermission(newStatus, permissionEngine.canDecommissionAccount(simUser.role), simUser.role)
  ]);

  if (failure) {
    return { simResult: toSimResult(failure) };
  }

  // Execute Transition
  const updatedAccounts = accounts.map((acc) =>
    acc.id === target.id ? { ...acc, status: newStatus, version: (acc.version || 1) + 1 } : acc
  );

  const bus = new EventBus();
  if (newStatus === "Active") {
    bus.publish(
      {
        idPrefix: "evt-act",
        eventName: "AccountActivated",
        triggerSource: "MasterDataService.TransitionStatus",
        payload: { AccountID: target.id, AccountCode: target.code, ActivatedBy: simUser.userId, EffectiveDate: timestamp.split("T")[0] }
      },
      timestamp
    );
  } else if (newStatus === "Archived") {
    bus.publish(
      {
        idPrefix: "evt-arc",
        eventName: "AccountArchived",
        triggerSource: "MasterDataService.TransitionStatus",
        payload: { AccountID: target.id, AccountCode: target.code, ArchivedBy: simUser.userId, FinalEndingBalance: target.balance }
      },
      timestamp
    );
  } else if (newStatus === "Deleted") {
    bus.publish(
      {
        idPrefix: "evt-del",
        eventName: "AccountDeleted",
        triggerSource: "MasterDataService.TransitionStatus",
        payload: { AccountID: target.id, AccountCode: target.code, DeletedBy: simUser.userId, AuditJustification: payload.changeReason }
      },
      timestamp
    );
  }

  const auditEntry: AuditLogEntry = {
    id: generateLogId("aud"),
    timestamp,
    action: "STATUS_TRANSITION",
    accountCode: target.code,
    user: simUser.name,
    role: simUser.role,
    changeReason: payload.changeReason,
    details: `Successfully transitioned account status of ${target.code} from '${oldStatus}' to '${newStatus}'.`,
    version: (target.version || 1) + 1
  };

  return {
    simResult: {
      success: true,
      title: "ACCOUNT STATUS DEPLOYED",
      details: `Successfully set status of G/L G/L '${target.code}' to '${newStatus}'. System caches and validation lookups cleared.`,
      triggeredRules: [
        "BR-COA-STS-02 Transition Matrix Checked (OK)",
        "BR-COA-STS-03 Balance / Child Integrity Checked (OK)",
        "BR-COA-STS-04 Zero Balance Archive Checked (OK)",
        "BR-COA-SEC-03 Security Policy Validated"
      ],
      eventsPublished: bus.publishedNames
    },
    mutations: {
      accounts: updatedAccounts,
      eventsToPrepend: bus.toLogPrepend(),
      auditEntriesToPrepend: [auditEntry],
      resetForm: true,
      clearSelection: true
    }
  };
}

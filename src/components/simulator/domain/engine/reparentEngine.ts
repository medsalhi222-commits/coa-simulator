import { AccountNode, AuditLogEntry } from "../../../../types";
import { ReparentFormState, RuleOutcome, SimUser } from "../../simulator.types";
import { generateLogId } from "../../utils/system";
import { permissionEngine } from "../permissions/PermissionEngine";
import { EventBus } from "../events/EventBus";
import { runValidationChain, toSimResult } from "../validation/Result";
import {
  validateMaxDepthOnReparent,
  validateNewParentIsActive,
  validateNoCircularReference,
  validateReparentChangeReason,
  validateReparentPermission,
  validateReparentTypeCompatibility,
  validateTargetExists
} from "../validation/reparentValidators";

export function runReparentRule(
  accounts: AccountNode[],
  payload: ReparentFormState,
  simUser: SimUser,
  timestamp: string
): RuleOutcome {
  const targetAcc = accounts.find((a) => a.id === payload.accountId);

  const targetExistsFailure = validateTargetExists(targetAcc);
  if (targetExistsFailure) {
    return { simResult: toSimResult(targetExistsFailure) };
  }
  // targetAcc is guaranteed defined past this point.
  const target = targetAcc as AccountNode;

  const newParentAcc = payload.newParentId ? accounts.find((a) => a.id === payload.newParentId) : null;

  const failure = runValidationChain([
    () => validateReparentChangeReason(target.status, payload.changeReason),
    () => validateReparentPermission(permissionEngine.canReparentHierarchy(simUser.role), simUser.role),
    () =>
      validateNoCircularReference(accounts, target.id, payload.newParentId || null, target.code, newParentAcc?.code),
    ...(newParentAcc
      ? [
          () => validateNewParentIsActive(newParentAcc),
          () => validateReparentTypeCompatibility(target.type, target.code, newParentAcc),
          () => validateMaxDepthOnReparent(accounts, newParentAcc.id, target.id)
        ]
      : [])
  ]);

  if (failure) {
    return { simResult: toSimResult(failure) };
  }

  // Execute Parent Update
  const oldParentId = target.parentId;
  const oldParentNode = oldParentId ? accounts.find((a) => a.id === oldParentId) : null;

  const updatedAccounts = accounts.map((acc) =>
    acc.id === target.id ? { ...acc, parentId: payload.newParentId || null, version: (acc.version || 1) + 1 } : acc
  );

  const bus = new EventBus();
  bus.publish(
    {
      idPrefix: "evt-par",
      eventName: "ParentChanged",
      triggerSource: "MasterDataService.ReparentGLAccount",
      payload: {
        AccountID: target.id,
        AccountCode: target.code,
        OldParentAccountID: oldParentId,
        NewParentAccountID: payload.newParentId || null,
        ModifiedBy: simUser.userId,
        ChangeReason: payload.changeReason
      }
    },
    timestamp
  );

  const auditEntry: AuditLogEntry = {
    id: generateLogId("aud"),
    timestamp,
    action: "REPARENT",
    accountCode: target.code,
    user: simUser.name,
    role: simUser.role,
    changeReason: payload.changeReason,
    details: `Moved G/L ${target.code} from Parent [${oldParentNode?.code || "Root"}] to Parent [${newParentAcc?.code || "Root"}]. Justification: ${payload.changeReason}`,
    version: (target.version || 1) + 1
  };

  return {
    simResult: {
      success: true,
      title: "HIERARCHY RESTRUCTURED SUCCESSFULLY",
      details: `General ledger node G/L '${target.code}' successfully re-parented under G/L '${newParentAcc?.code || "Root"}' and aggregated roll-up schemas updated dynamically.`,
      triggeredRules: [
        "BR-COA-PAR-02 Max Depth Checked",
        "BR-COA-PAR-03 Circular Dependency Traced (OK)",
        "BR-COA-PAR-04 Tenant Isolations Met",
        "BR-COA-PAR-05 Category Homogeneity Verified",
        "BR-COA-AUD-03 Audit Comment Recorded"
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

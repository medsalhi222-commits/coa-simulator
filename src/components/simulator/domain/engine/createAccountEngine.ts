import { AccountNode, AuditLogEntry } from "../../../../types";
import { CreateAccountFormState, RuleOutcome, SimUser } from "../../simulator.types";
import { generateLogId } from "../../utils/system";
import { permissionEngine } from "../permissions/PermissionEngine";
import { EventBus } from "../events/EventBus";
import { runValidationChain, toSimResult } from "../validation/Result";
import {
  validateCodeFormat,
  validateCodeUniqueness,
  validateCreatePermission,
  validateMaxDepthOnCreate,
  validateParentExists,
  validateParentTypeCompatibility,
  validateReservedCode,
  validateRequiredFields,
  validateSiblingNameUniqueness
} from "../validation/createAccountValidators";

export function runCreateAccountRule(
  accounts: AccountNode[],
  payload: CreateAccountFormState,
  simUser: SimUser,
  timestamp: string
): RuleOutcome {
  const cleanCode = payload.code.trim();
  const cleanName = payload.name.trim();

  // Resolve the parent up front (if any) — later validators need the resolved
  // node, and its own existence check must run before them, exactly like the
  // original nested `if (payload.parentId) { ... }` block.
  let parentNode: AccountNode | null = null;
  if (payload.parentId) {
    const resolved = validateParentExists(accounts, payload.parentId);
    if (resolved.failure) {
      return { simResult: toSimResult(resolved.failure) };
    }
    parentNode = resolved.parentNode;
  }

  const failure = runValidationChain([
    () => validateRequiredFields(cleanCode, cleanName, payload.type),
    () => validateCodeFormat(cleanCode),
    () => validateCodeUniqueness(accounts, cleanCode),
    () => validateCreatePermission(permissionEngine.canCreateAccountWithStatus(simUser.role, payload.status), simUser.role),
    () => validateReservedCode(cleanCode),
    ...(parentNode
      ? [
          () => validateParentTypeCompatibility(parentNode!, payload.type),
          () => validateSiblingNameUniqueness(accounts, parentNode!.id, parentNode!.code, cleanName),
          () => validateMaxDepthOnCreate(accounts, parentNode!.id)
        ]
      : [])
  ]);

  if (failure) {
    return { simResult: toSimResult(failure) };
  }

  // All checks passed! Execute Save Operation.
  const newAccountId = "act-" + cleanCode;
  const newAccountRecord: AccountNode = {
    id: newAccountId,
    code: cleanCode,
    name: cleanName,
    type: payload.type,
    status: payload.status,
    isPostable: payload.isPostable,
    parentId: payload.parentId || null,
    currency: payload.currency,
    isSystemControlled: payload.isSystemControlled,
    postingBlocked: false,
    balance: 0,
    version: 1,
    description: payload.description
  };

  const bus = new EventBus();

  // Published chronologically: creation first, then (if applicable) activation.
  bus.publish(
    {
      idPrefix: "evt-cre",
      eventName: "AccountCreated",
      triggerSource: "MasterDataService.CreateGLAccount",
      payload: {
        AccountID: newAccountId,
        AccountCode: cleanCode,
        AccountName: cleanName,
        AccountType: payload.type,
        Status: payload.status,
        CreatedBy: simUser.userId,
        Timestamp: timestamp
      }
    },
    timestamp
  );

  if (payload.status === "Active") {
    bus.publish(
      {
        idPrefix: "evt-act",
        eventName: "AccountActivated",
        triggerSource: "MasterDataService.CreateAndActivate",
        payload: {
          AccountID: newAccountId,
          AccountCode: cleanCode,
          ActivatedBy: simUser.userId,
          EffectiveDate: timestamp.split("T")[0]
        }
      },
      timestamp
    );
  }

  const auditEntry: AuditLogEntry = {
    id: generateLogId("aud"),
    timestamp,
    action: "CREATE",
    accountCode: cleanCode,
    user: simUser.name,
    role: simUser.role,
    details: `Created new ${payload.status} account G/L ${cleanCode} (${cleanName}) of type ${payload.type}. IsPostable: ${payload.isPostable}.`,
    version: 1
  };

  return {
    simResult: {
      success: true,
      title: "ACCOUNT MASTER RECORD COMMITTED",
      details: `Successfully registered general ledger node G/L '${cleanCode}' under transactional integrity parameters. Record version locked at V1.`,
      triggeredRules: [
        "BR-COA-CRE-01 Required Fields Checked",
        "BR-COA-CRE-03 Default Values Assigned",
        "BR-COA-CRE-05 Sibling Unique Check Passed",
        "BR-COA-CRE-06 Type Matching Check Passed",
        "BR-COA-NUM-01 Unique Key Constraints Passed"
      ],
      eventsPublished: bus.publishedNames
    },
    mutations: {
      accounts: [...accounts, newAccountRecord],
      eventsToPrepend: bus.toLogPrepend(),
      auditEntriesToPrepend: [auditEntry],
      resetForm: true
    }
  };
}

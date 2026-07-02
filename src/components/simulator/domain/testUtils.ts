import { AccountNode } from "../../../types";

export function makeAccount(overrides: Partial<AccountNode> = {}): AccountNode {
  return {
    id: "act-100000",
    code: "100000",
    name: "Cash and Equivalents",
    type: "Asset",
    status: "Active",
    isPostable: true,
    parentId: null,
    currency: "ANY",
    isSystemControlled: false,
    postingBlocked: false,
    balance: 0,
    version: 1,
    description: "",
    ...overrides
  };
}

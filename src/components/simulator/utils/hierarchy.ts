import { AccountNode } from "../../../types";

/** Traverse up the parent chain to compute a node's depth (root = 1). */
export function calculateDepth(accounts: AccountNode[], parentId: string | null): number {
  if (!parentId) return 1;
  const parent = accounts.find((a) => a.id === parentId);
  if (!parent) return 1;
  return 1 + calculateDepth(accounts, parent.parentId);
}

/** Traverse down the children to compute how tall a node's subtree is. */
export function calculateSubtreeHeight(accounts: AccountNode[], nodeId: string): number {
  const children = accounts.filter((a) => a.parentId === nodeId);
  if (children.length === 0) return 0;
  return 1 + Math.max(...children.map((c) => calculateSubtreeHeight(accounts, c.id)));
}

/**
 * Returns true if attaching `startId` under `targetParentId` would create a
 * circular parent/child reference.
 */
export function detectsCycle(
  accounts: AccountNode[],
  startId: string,
  targetParentId: string | null
): boolean {
  if (!targetParentId) return false;
  if (startId === targetParentId) return true;

  let current: AccountNode | undefined = accounts.find((a) => a.id === targetParentId);
  while (current) {
    if (current.parentId === startId) {
      return true;
    }
    current = current.parentId ? accounts.find((a) => a.id === current!.parentId) : undefined;
  }
  return false;
}

export function getSystemTimestamp(): string {
  return new Date().toISOString();
}

/** Matches the original inline `"TXN-" + Math.floor(Math.random() * 900000 + 100000)`. */
export function generateTransactionId(): string {
  return "TXN-" + Math.floor(Math.random() * 900000 + 100000);
}

/** Matches the original inline `prefix + "-" + Math.floor(Math.random() * 100000)`. */
export function generateLogId(prefix: string): string {
  return `${prefix}-${Math.floor(Math.random() * 100000)}`;
}

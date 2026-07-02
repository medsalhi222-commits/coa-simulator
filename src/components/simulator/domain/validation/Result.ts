export interface ValidationFailure {
  title: string;
  details: string;
  triggeredRules: string[];
  exceptionCode: string;
}

export type ValidationOutcome = ValidationFailure | null;

export function fail(
  title: string,
  details: string,
  triggeredRules: string[],
  exceptionCode: string
): ValidationFailure {
  return { title, details, triggeredRules, exceptionCode };
}

/**
 * Runs validators in order, stopping at (and returning) the first failure.
 * Each validator is a zero-arg closure (`() => ValidationOutcome`) so callers
 * can capture exactly the values a given check needs and each check stays
 * independently unit-testable. Order matters and is preserved intentionally —
 * it mirrors the sequence of checks the business rules were originally
 * specified in.
 */
export function runValidationChain(validators: Array<() => ValidationOutcome>): ValidationFailure | null {
  for (const validate of validators) {
    const outcome = validate();
    if (outcome) return outcome;
  }
  return null;
}

/** Adapts a ValidationFailure into the failed-SimResult shape the UI expects. */
export function toSimResult(failure: ValidationFailure): {
  success: false;
  title: string;
  details: string;
  triggeredRules: string[];
  eventsPublished: string[];
  exceptionCode: string;
} {
  return { success: false, eventsPublished: [], ...failure };
}

# COA Interactive Simulator — Business Engine Architecture

Refactored from a single ~1300-line component into a layered, unit-test-ready
business engine. No business rules, messages, exception codes, or UI behavior
were changed — this is structural only. Verified with `tsc --noEmit` (0 errors)
and a 70-test Vitest suite (all passing, including render/interaction tests
added in Sprint 1).

## Layers

```
src/components/
├── InteractiveSimulator.tsx        UI orchestrator: state + wiring only
└── simulator/
    ├── simulator.types.ts          Form shapes, SimUser, RuleOutcome contract, defaults
    ├── components/                 Presentational only, no business logic
    │   ├── OperatorContextBar.tsx
    │   ├── ActionTabsNav.tsx
    │   ├── ResultPanel.tsx
    │   └── forms/                  One form component per tab
    ├── utils/
    │   ├── hierarchy.ts            Depth / subtree-height / cycle detection
    │   └── system.ts               Timestamp + id generators
    └── domain/                     ← the business engine
        ├── permissions/
        │   └── PermissionEngine.ts     Every BR-COA-SEC role check, centralized
        ├── events/
        │   └── EventBus.ts             Collects domain events; hands them back
        │                               in the log's newest-first order
        ├── validation/
        │   ├── Result.ts                ValidationFailure contract + chain runner
        │   ├── createAccountValidators.ts
        │   ├── reparentValidators.ts
        │   ├── statusTransitionValidators.ts
        │   ├── editMetadataValidators.ts
        │   └── postingValidators.ts
        ├── engine/                      One orchestrator per tab/action
        │   ├── createAccountEngine.ts
        │   ├── reparentEngine.ts
        │   ├── statusTransitionEngine.ts
        │   ├── editMetadataEngine.ts
        │   ├── postingEngine.ts
        │   └── index.ts
        └── testUtils.ts                 Shared account fixture builder
```

Every `*.test.ts` file sits next to the code it tests.

## How the pieces fit together

- **Validators** (`domain/validation/*`) are small, pure functions. Each one
  owns exactly one BR-COA rule and returns `null` (passed) or a
  `ValidationFailure` (title/details/triggeredRules/exceptionCode) — nothing
  else. They take primitive/plain-object inputs, so they're trivial to unit
  test in isolation.

- **PermissionEngine** centralizes every role check that used to be inline
  (`simUser.role === "GL_Accountant" && ...`, etc.). It's stateless and has
  one method per authorization decision.

- **EventBus** replaces the ad-hoc "push this into an array, in the right
  order" logic. It records events in the order they actually happen
  (`bus.publish(...)`) and exposes `toLogPrepend()` to hand them back in the
  reverse (newest-first) order the log renders in — the same ordering the
  original component produced through chained `setEventLog` calls, now
  documented and tested instead of implicit.

- **Engines** (`domain/engine/*`) are the orchestrators — one per simulator
  tab. Each engine runs the exact same sequence of checks the original inline
  `if/return` chain did (permission checks via `PermissionEngine`, business
  checks via the validators, via `runValidationChain` for short-circuiting),
  then builds the `RuleOutcome` (a `SimResult` plus a `mutations` payload
  describing exactly what should change: accounts array, events to prepend,
  audit entries to prepend, whether to reset the form, whether to clear the
  tree selection).

- **`InteractiveSimulator.tsx`** no longer contains any business logic. It
  holds React state, calls the right engine for the active tab, and applies
  the returned `mutations` via `setAccounts` / `setEventLog` / `setAuditLog` /
  `setSelectedAccount`. All five tabs' subtle differences (e.g. EDIT never
  resets its form, POSTING never clears selection or publishes events) are
  preserved exactly, driven by what each engine puts in `mutations`.

## Running the tests

```bash
npm install
npm run typecheck   # tsc --noEmit
npm test            # vitest run
```

66 of the 70 tests cover: every validator's pass/fail branches, the full
STATUS_TRANSITION legality matrix (all 20 from/to combinations), the
PermissionEngine's allow/deny paths, EventBus ordering, hierarchy-traversal
edge cases, and end-to-end engine tests for each of the 5 actions (including
the create-and-activate event-ordering quirk and the posting balance rollup
through multiple ancestor levels). The remaining 4, added in Sprint 1, live
at `src/__tests__/App.render.test.tsx` and actually mount the full component
tree in jsdom to verify the UI itself (not just the business logic) works.

## Note on import paths

`src/types.ts` here is a stand-in reconstructed from how the original
component used `AccountNode` / `AccountStatus` / `EventLogEntry` /
`AuditLogEntry`. If your real project's `types.ts` lives elsewhere or has
different field names, swap it in and adjust the relative imports
(`../../types`, `../../../../types`, etc.) to match your actual folder depth.

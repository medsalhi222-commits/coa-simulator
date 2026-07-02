# FinMate — Chart of Accounts (COA) Simulator

An interactive Chart-of-Accounts business-rules simulator for the FinMate
ERP project: create, re-parent, transition status, edit metadata, and
simulate journal postings against a COA tree, with every action running
through a dedicated validation/permission/event-bus engine layer.

**Status:** Sprint 1 complete — builds clean, lints clean, 70/70 tests
passing. See [`docs/SPRINT-1-REPORT.md`](docs/SPRINT-1-REPORT.md) for the
full production-readiness report.

## Quick start

```bash
npm install
npm run dev        # local dev server
```

```bash
npm run typecheck  # tsc --noEmit — 0 errors
npm run lint       # eslint . — 0 errors, 0 warnings
npm test           # vitest run — 70/70 passing
npm run build      # production build → dist/
npm run preview    # serve the production build locally
```

## Project structure

```
src/
├── App.tsx                    App shell (seed data + state, wires the simulator)
├── main.tsx                   React entry point
├── types.ts                   Shared domain types (AccountNode, AuditLogEntry, ...)
├── __tests__/                 App-level render/interaction tests
└── components/
    ├── InteractiveSimulator.tsx     UI orchestrator — state + wiring only
    └── simulator/
        ├── components/               Presentational components (tabs, forms, result panel)
        ├── utils/                    Hierarchy traversal + id/timestamp helpers
        └── domain/                   The business engine
            ├── permissions/              Centralized role/authorization checks
            ├── events/                   Domain event bus
            ├── validation/               One module of pure validators per action
            └── engine/                   One orchestrator per action (Create/Reparent/Status/Edit/Post)
```

Full architectural writeup, including why each layer exists and how the
pieces compose: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

Deployment instructions: [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Testing

70 tests across 11 files — pure business-logic unit tests for every
validator, the permission engine, and the event bus, plus end-to-end engine
tests for all 5 actions, plus jsdom render/interaction tests that mount the
real UI and click through it. Every `*.test.ts`/`*.test.tsx` file sits next
to the code it tests.

## CI

`.github/workflows/ci.yml` runs typecheck → lint → test → build on every
push/PR to `main` and uploads the `dist/` build as an artifact.

## Notes

- No backend/persistence exists — this is a front-end simulator; all state
  lives in React. See the architecture doc and audit report for what a
  production GL would additionally need.
- `src/types.ts` is a reconstructed stand-in for the project's real domain
  types; swap it for the canonical one if it differs.

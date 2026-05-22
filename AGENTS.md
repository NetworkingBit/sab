# AGENTS.md

## Cursor Cloud specific instructions

### Overview

MSP Analytics Portal — a Next.js 16 (App Router) dashboard aggregating data from IT management tools (Freshdesk, Microsoft 365, Meraki, Datto RMM, Google Workspace). Single service, no database, no Docker.

### Quick reference

| Task | Command |
|------|---------|
| Install deps | `npm install` |
| Dev server | `npm run dev` (port 3000) |
| Lint / type-check | `npm run lint` (runs `tsc --noEmit`) |
| Production build | `npm run build` |

### Notes

- **All external APIs are optional.** The app falls back to hardcoded sample data in `lib/sample-data.ts` when API keys are absent. No secrets are required to run or test the dashboard locally.
- **The `lint` script runs `tsc --noEmit`**, not ESLint. ESLint is installed (`eslint-config-next`) but there is no `eslint` npm script; run `npx eslint .` if ESLint checking is needed.
- **The main codebase lives on the `cursor/msp-dashboard-cleanup-93c7` branch**, not `main` (which only has an initial commit with an empty README).
- Node 22.x and npm 10.x work without issues.

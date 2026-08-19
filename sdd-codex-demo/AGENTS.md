# SDD Codex Agent Rules

This repository follows Spec-Driven Development (SDD).

Before making any code change:

1. Read `docs/constitution.md` and follow the team rules.
2. Read `docs/spec.md` and keep implementation aligned with acceptance criteria.
3. Read `docs/plan.md` and `docs/tasks.md` before editing.

Hard rules:

- Do not modify anything under `docs/` unless the user explicitly asks.
- Use TypeScript strict mode and React function components.
- Every public component or exported function must have a JSDoc comment.
- Do not use `any`, enums, or invented APIs that are not in `docs/spec.md`.
- When the task is complete, run `npm test`, `npm run build`, and `npm run lint` if configured; fix every failure.
- Report changed files and verification results in the final summary.

# AGENTS.md — Hooks & Patterns component kit

Small reusable component kit + showcase page demonstrating advanced React hooks
and composition patterns. Built with Vite + React + TypeScript.

## Commands

```bash
npm install
npm run dev            # dev server
npm run build          # typecheck + production build
npm run preview        # production preview on http://localhost:4173
npm run lint           # oxlint
npm run format         # oxfmt (writes), npm run format:check (CI)
npm run test           # vitest run
npm run test:coverage  # vitest run --coverage (thresholds in vitest.config.ts)
npm run e2e            # playwright test (builds and previews the app itself)
```

## Architecture

```
src/
  components/
    tabs/            compound Tabs component (Tabs/TabsList/Tab/TabsPanel)
    modal/           accessible Modal rendered via Portal
    combobox/        Combobox/Autocomplete with imperative handle
    filtered-list/   responsive filterable list (useDeferredValue/useTransition)
  hooks/             reusable custom hooks (useOnClickOutside, useMediaQuery, ...)
  pages/
    ShowcasePage.tsx showcase composing the kit
  test/
    setup.ts         jest-dom + cleanup
  App.tsx
  main.tsx
e2e/                 Playwright end-to-end specs
```

## Rules

- TypeScript strict, function components only. No `any`, no `ts-ignore`,
  no class components, no component libraries (no MUI/AntD/Radix/Headless UI).
- No direct DOM manipulation outside justified refs/portals/focus management.
- Memoization (`useMemo`/`useCallback`/`React.memo`) is out of scope — do not
  center the solution on it.
- Accessibility is required: keyboard operability and correct ARIA wiring.
- Styles are plain CSS next to components, readable class names.
- Tests: Vitest + RTL for units/hooks/components (keyboard/focus behavior).
  Playwright in `e2e/` for real-browser flows against the production build.
- Prefer role-based locators in tests (`getByRole`, `getByLabel`).
- Coverage thresholds (statements 80 / branches 70 / functions 80 / lines 80)
  are enforced in `vitest.config.ts`.
- Keep `CHANGELOG.md` append-only: dated sessions, what was done, decisions
  taken and why. Never rewrite history.
- Work on branch `advanced-hooks_VnukDima`; PR targets `advanced-hooks`,
  never `main`.

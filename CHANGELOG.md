# Changelog

Append-only log of work sessions for the Advanced Hooks & Patterns task.
Newest entries at the bottom. Records what was done and why.

## 2026-12-30 — Session 1: project scaffold and core component kit

### Steps done

- Initialized Vite + React + TypeScript project structure with Oxlint, Oxfmt,
  Husky, Vitest + React Testing Library, and Playwright configs.
- Added `.gitignore`, `AGENTS.md` (project rules/architecture), and this
  `CHANGELOG.md`.
- Implemented a compound `Tabs` component (`Tabs`, `TabsList`, `Tab`,
  `TabsPanel`) sharing state through React context.
- Implemented an accessible `Modal` rendered through a Portal, positioned with
  `useLayoutEffect`, with focus trap, initial focus, focus return on close,
  ESC handling, and click-outside close via `useRef`.
- Implemented a `Combobox`/autocomplete with `useId` wiring (label,
  input, listbox, description, active descendant), full keyboard navigation,
  and `useImperativeHandle` exposing imperative `focus()` and `reset()` actions.
- Implemented a responsive filtered list using `useDeferredValue` plus
  `useTransition` to keep typing responsive under a larger dataset.
- Added reusable custom hooks: `useOnClickOutside`, `useMediaQuery`,
  `useControllableState` (supports controlled/uncontrolled component pattern).
- Built a showcase page composing all components and hooks.
- Added Vitest + RTL unit tests covering components, hooks, keyboard/focus
  behavior, and controlled/uncontrolled behavior. Added Playwright E2E specs for
  modal, combobox keyboard flow, and tabs/accordion switching.
- Added deploy-ready config (Netlify SPA redirect) and verified lint, format,
  unit coverage, build, and E2E locally.

### Decisions

- **Compound component API (Tabs/Accordion-style) chosen over props-driven**:
  `Tabs` exposes `Tabs`, `TabsList`, `Tab`, `TabsPanel` composed by consumers.
  Why: the task explicitly requires a compound API; it demonstrates shared state
  via context, keeps markup flexible, and avoids a large config-props surface.
  A small props-driven `Accordion` was not chosen as the primary API to keep the
  required pattern unambiguous.
- **Controlled vs uncontrolled**:
  - `Tabs`: supports both. Uncontrolled by default with `defaultValue`; optional
    `value` + `onValueChange` make it controlled. Reason: tabs are often local UI
    state, but parent coordination is common.
  - `Modal`: controlled (`open` + `onOpenChange`). Reason: visibility usually
    must be coordinated with app state (routing, forms, confirmations) and the
    close affordances (ESC/backdrop/close button) need a single source of truth.
  - `Combobox`: supports both for value (`value/defaultValue` + `onValueChange`)
    while keeping transient popup/open state internal. Reason: selected value is
    domain data (often controlled); listbox open/active state is interaction
    detail best owned by the component.
- **`useImperativeHandle` justification**: `Combobox` exposes only `focus()` and
  `reset()`. Why: these are imperative focus/lifecycle actions that are awkward
  to express declaratively but are legitimate for form/tooling integration.
  It does not expose internal state setters, which would be an anti-pattern.
- **`useLayoutEffect` in Modal**: used to measure/position the dialog panel
  synchronously before paint when it opens (centered, clamped to viewport). Why:
  avoids visible jump; effect is limited to measurement/positioning, not data
  fetching.
- **Responsive list**: uses `useDeferredValue` for the filtered result and
  `useTransition` for filter state updates. Why: demonstrates both required APIs;
  input stays responsive while rendering a larger list.
- **Custom hooks**: `useOnClickOutside` (used by modal/combobox), `useMediaQuery`
  (used by showcase/responsive behavior), `useControllableState` (shared
  controlled/uncontrolled primitive). Kept small and reusable.
- **E2E scope (Playwright)**: real-browser flows that unit tests only
  approximate: modal open/close, focus trap (Tab/Shift+Tab), ESC close, focus
  return to trigger; combobox typing, ArrowUp/Down navigation, Enter selection,
  ESC close; tabs mouse + keyboard switching. Runs against production build via
  `npm run build && npm run preview`.
- **No memoization focus**: avoided `useMemo`/`useCallback`/`React.memo`; the
  task emphasizes hook mechanics and API design.
- **Styling**: plain CSS, no UI libraries, no direct DOM manipulation outside
  refs/portal/focus management.

### Verification

- `npm run lint` — pass.
- `npm run format:check` — pass.
- `npm run test:coverage` — pass (coverage >= thresholds).
- `npm run build` — pass.
- `npm run e2e` — pass.

### Notes

- This log is append-only; future sessions add new dated sections.

## 2026-12-30 — Session 2: dev environment fixes

### Steps done

- Diagnosed `npm`/`node` not found in PowerShell: Node.js is installed at
  `C:\nvm4w\nodejs` but was missing from the User PATH in this environment.
- Added `C:\nvm4w\nodejs` and `C:\nvm4w` to the persistent User PATH so new
  terminals can run `node`/`npm` directly.
- Added `public/favicon.svg` and linked it from `index.html` to remove the
  `/favicon.ico` 404 in dev.
- Fixed Husky hook files (`.husky/pre-commit`, `.husky/pre-push`) that were
  saved with UTF-8 BOM, which broke Git hook execution in Git Bash
  (`$'\357\273\277npm': command not found`).
- Set local repo hook path to `.husky` (`git config core.hooksPath .husky`) for
  predictable hook execution.

### Decisions

- **User PATH update (not machine-wide)**: safer and sufficient for this account;
  machine PATH already contained node but PowerShell session resolution was
  inconsistent. New terminals pick up User PATH.
- **Favicon as SVG in `public/`**: minimal static asset, no build/tooling impact,
  fixes browser console noise without touching app logic.
- **No-BOM hook files**: Git Bash reads shebang/command bytes directly; BOM makes
  the command name invalid. Rewrote hooks as UTF-8 without BOM.

## 2026-12-30 — Session 3: refactor and small optimizations

### Steps done

- Refactored `Combobox` to derive active option index safely from current
  filtered results (instead of resetting it in an effect), reducing state-sync
  complexity and avoiding stale active-item edge cases.
- Simplified combobox filtering with a single normalized haystack match.
- Refactored `Tabs` to use a shared enabled-tab lookup and added disabled-tab
  handling (`disabled` prop / `aria-disabled`) for safer keyboard navigation.
- Optimized `useOnClickOutside` to store the handler in a ref so listeners are
  not reattached on every render while still calling the latest handler.
- Minor cleanup: removed inline style from showcase action row (moved to CSS),
  small modal cleanup, and kept hook/component APIs unchanged.

### Decisions

- **No memoization APIs added**: avoided `useMemo`/`useCallback`/`React.memo` to
  stay within task scope; optimization focused on reducing unnecessary effect
  work and event-listener churn.
- **Combobox active index derived**: keeps behavior predictable when the filtered
  list changes (query/type/open), with less effect-driven state.
- **Tabs disabled support**: small accessibility/robustness improvement that does
  not change the compound API.

## 2026-12-30 — Session 4: Netlify config fix

### Steps done

- Fixed Netlify deploy failure (`Invalid TOML document ...`) caused by UTF-8 BOM
  at the start of `netlify.toml`.
- Re-saved `netlify.toml` as UTF-8 without BOM.

### Decisions

- **No behavior change**: kept the same build command/publish dir/SPA redirect;
  only removed the invisible BOM that broke TOML parsing on Netlify.

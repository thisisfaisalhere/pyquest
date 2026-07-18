# PyQuest Technical Foundation

> **Status:** Approved technical baseline  
> **Role:** Source of truth for engineering stack and architecture decisions  
> **UX boundary:** Visual design, interaction details, narrative pacing, and final
> copy belong in the future UX plan. That plan should reference this document
> instead of duplicating its technical decisions.

## Summary

This foundation establishes the application architecture, Python runtime,
code-input capabilities, persistence, styling infrastructure, and test harness
without deciding screen composition, visual tokens, narrative pacing, or final
copy.

After the UX plan is complete, both plans will be merged into one implementation
sequence.

## Technology stack

- Retain React 19, TypeScript 6, Vite 8, pnpm, and the existing React Compiler.
- Add Tailwind CSS 4 through `@tailwindcss/vite`, using its Vite-native
  integration and CSS `@theme` variables. The UX plan will define the actual
  tokens.
- Use Tailwind for layout, responsive variants, typography, spacing, and state
  styling.
- Keep a small global CSS layer for CodeMirror internals, drag overlays,
  keyframes, reduced-motion behavior, and browser normalization.
- Do not add a component library, router, animation framework, audio library, or
  external state-management dependency.
- Use CSS/WAAPI for motion, inline React SVG for dynamic illustration, and Web
  Audio for synthesized effects.

### Functional dependencies

- `@dnd-kit/core` for pointer, touch, and keyboard-accessible code-piece
  interactions, with customized announcements and tap-to-place controls. See
  the [dnd-kit accessibility guidance](https://docs.dndkit.com/guides/accessibility).
- CodeMirror 6 core packages plus `@codemirror/lang-python` for a deliberately
  composed editor configuration.
- An exact Pyodide dependency version, using its matching versioned CDN path for
  runtime assets.
- Vitest, jsdom, React Testing Library, and `user-event` for unit and component
  testing.
- Playwright and `@axe-core/playwright` for browser, responsive, and automated
  accessibility checks.

## Application architecture

### State and data flow

- Use a single `useReducer` store exposed through narrowly scoped React
  contexts:
  - State context for reading experience state.
  - Dispatch context for sending events without unnecessary rerenders.
- Keep phase and mission navigation inside the reducer; do not introduce URL
  routing for this compact multi-mission experience.
- Separate serializable progress state from transient state such as active
  drags, worker instances, timers, and audio contexts.
- Persist reducer state through a storage adapter rather than accessing
  `localStorage` directly from components.
- Restore saved state before rendering the interactive experience to avoid
  briefly showing incorrect first-visit UI.

### Core types

- `ExperienceState`: current phase, lesson position, completed beats, code
  drafts, scaffold placements, preferences, and completion state.
- `ExperienceEvent`: explicit navigation, code-editing, piece-placement, run,
  result, hint, reset, and preference events.
- `InputMode = 'assemble' | 'hybrid' | 'editor'`.
- `CodePiece`: stable ID, emitted Python source, semantic kind, and accessible
  label.
- `AssemblySchema`: ordered typed slots, compatible piece kinds, and
  deterministic source formatting.
- `LessonDefinition`: content identifier, input mode, initial source, optional
  assembly schema, expected runtime observations, and hint identifiers.
- `ProgressV1`: versioned serializable subset of `ExperienceState`.
- Invalid, malformed, or unsupported progress versions reset through a type
  guard without throwing.

### Input adapters

- Implement `CodeAssembly` as a controlled component that receives a schema and
  placements, then emits placements and generated source.
- Make drag and drop an enhancement: every piece is a semantic button and
  supports drag, tap or click selection, and keyboard placement.
- Keep generated Python as the canonical output of assembly; do not create a
  separate block-code AST or proprietary language.
- Implement `PythonEditor` as a CodeMirror adapter with `value`, `onChange`,
  focus control, and an insertion command.
- In hybrid mode, syntax-piece placement invokes a CodeMirror transaction at a
  declared insertion range. After insertion, CodeMirror remains authoritative.
- Keep editor and drag implementation details outside lesson definitions so UX
  can change presentation without changing runtime logic.

## Python runtime boundary

- Implement a `PythonRuntimeClient` on the main thread and a module Web Worker
  provider.
- Import the pinned Pyodide loader from npm and derive the matching versioned CDN
  `indexURL`, following the official
  [bundler](https://pyodide.org/en/stable/usage/working-with-bundlers.html) and
  [worker](https://pyodide.org/en/stable/usage/webworker.html) patterns.
- Support discriminated messages:
  - Main thread: `initialize`, `run`, `dispose`.
  - Worker: `ready`, `result`, `runtimeError`.
- Correlate runs with request IDs and ignore responses that do not match the
  currently active request.
- Execute each attempt in a fresh Python namespace and capture stdout and stderr
  independently.
- Return only requested, JSON-safe global values; destroy Pyodide proxies inside
  the worker.
- Set a three-second execution deadline. On timeout, terminate the worker, return
  a typed timeout error, and create a clean worker for the next attempt.
- Expose runtime states `idle`, `loading`, `ready`, `running`, and `failed` so the
  UX can design loading, retry, and disabled states later.
- Normalize Python failures into typed categories such as syntax, name, type,
  unsupported-input, timeout, initialization, and unknown.
- Do not load third-party Python packages automatically. The worker is
  client-side isolation, not a security sandbox; it must receive no application
  secrets or privileged credentials.

## Validation and testing

- Keep lesson validation in pure TypeScript functions operating on normalized
  runtime observations: stdout lines, stderr, selected globals, and runtime
  error category.
- Test reducers, persistence guards, source generation, slot compatibility,
  CodeMirror insertion, validation, and error normalization with Vitest.
- Test drag, tap, and keyboard parity; focus restoration; live announcements;
  and reducer integration with React Testing Library.
- Mock `PythonRuntimeClient` for deterministic component and most browser-flow
  tests.
- Add one tagged Playwright smoke test against real versioned Pyodide CDN assets
  to verify initialization, execution, stdout capture, and timeout recovery.
- Configure Playwright projects for desktop Chromium and a narrow touch viewport;
  the UX plan will later supply final visual assertions and journeys.
- Add automated axe checks for the application shell, assembly interaction,
  editor state, and result feedback.
- Keep the existing formatting, linting, type-checking, build, and `pnpm check`
  workflow; extend it with explicit unit and browser-test scripts.

## Assumptions

- Tailwind is infrastructure only; colors, spacing, typography, breakpoints, and
  component appearance remain UX decisions.
- The technical layer supports assemble, hybrid, and editor input modes without
  deciding how many times each appears.
- CDN delivery and current evergreen browsers are accepted for the first
  release.
- Authentication, backend APIs, analytics, offline support, service workers,
  third-party Python packages, and deployment configuration remain outside this
  foundation.
- Implementation should begin only after the UX plan defines the experience
  that consumes these capabilities.

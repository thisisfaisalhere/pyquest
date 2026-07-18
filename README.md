# PyQuest

PyQuest is a React and TypeScript application built with Vite and the React
Compiler.

## Requirements

- Node.js 24
- pnpm 11.14.0

## Getting started

Install dependencies and start the development server:

```sh
pnpm install
pnpm dev
```

Installing dependencies also runs the `prepare` script, which configures the
repository's Husky Git hooks.

## Quality commands

```sh
pnpm format         # Format supported files with Prettier
pnpm format:check   # Check formatting without changing files
pnpm lint           # Run Oxlint and fail on warnings
pnpm typecheck      # Check the TypeScript projects
pnpm build          # Typecheck and create a production build
pnpm check          # Run all CI quality checks
```

The pre-commit hook runs lint-staged, applying Oxlint fixes and Prettier only to
staged files. The commit-message hook enforces
[Conventional Commits](https://www.conventionalcommits.org/).

Valid commit messages include:

```text
feat: add lesson view
fix(ui): correct spacing
docs: explain the development workflow
```

The full quality suite runs in GitHub Actions for pull requests and pushes to
`main`.

# Contributing to PDF Designer

Thank you for your interest in contributing to PDF Designer! This guide will help you get started.

## Table of Contents

- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Branching Strategy](#branching-strategy)
- [Commit Conventions](#commit-conventions)
- [Pull Request Process](#pull-request-process)
- [Testing](#testing)
- [Code Style](#code-style)

## Development Setup

### Prerequisites

- **Node.js** >= 18.0.0
- **pnpm** >= 9.0.0
- **Git**

### Installation

```bash
# 1. Fork and clone the repository
git clone https://github.com/<your-username>/pdf-designer.git
cd pdf-designer

# 2. Install dependencies
pnpm install

# 3. Build all packages (required for cross-package imports)
pnpm build

# 4. Start the preview app for development
pnpm --filter @pdf-designer/preview-app dev
```

### VSCode Extension Development

```bash
# Build the extension
pnpm --filter @pdf-designer/vscode-extension build

# Open the project in VSCode, then press F5 to launch the Extension Development Host
```

## Project Structure

```
packages/
├── core/              → IR types, utilities, element factories
├── renderer/          → React canvas editor (runs in webview)
├── adapter-pdf-lib/   → Code generation (IR → pdf-lib)
├── preview-app/       → Standalone dev server
└── vscode-extension/  → VSCode extension host
```

**Dependency graph:**

```
core → renderer → preview-app
core → adapter-pdf-lib → vscode-extension
core → vscode-extension
renderer → vscode-extension (bundled as webview)
```

## Development Workflow

1. **Pick a task** from the GitHub Issues or the task list.
2. **Create a branch** following the branching strategy.
3. **Implement** the change with atomic commits.
4. **Write tests** for any logic you add.
5. **Run checks** before pushing:
   ```bash
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm build
   ```
6. **Open a PR** following the PR template.

## Branching Strategy

| Branch Pattern | Purpose |
|---------------|---------|
| `main` | Stable, always buildable |
| `feat/<version>-<name>` | Feature branches (e.g., `feat/v0.1-foundation`) |
| `fix/<name>` | Bug fixes |
| `docs/<name>` | Documentation updates |

## Commit Conventions

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>
```

**Types:** `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `style`

**Scopes:** `core`, `renderer`, `adapter`, `extension`, `preview-app`

### Rules

- **One commit = one task.** Keep commits atomic and self-contained.
- **Never mix concerns.** Don't combine features with config or docs.
- **Every commit must build.** No broken states between commits.

See [AGENTS.md](AGENTS.md) for the full commit rulebook.

## Pull Request Process

1. Fill out the PR template completely.
2. Ensure all CI checks pass (lint, typecheck, test, build).
3. Include screenshots for any UI changes.
4. Request review from at least one maintainer.
5. Address all review comments before merging.
6. Squash-merge to `main`.

## Testing

- **Framework:** Vitest
- **Location:** `src/__tests__/` within each package
- **Naming:** `{module}.test.ts` or `{module}.test.tsx`

```bash
# Run all tests
pnpm test

# Run tests for a specific package
pnpm --filter @pdf-designer/core test

# Run tests in watch mode
pnpm test:watch
```

### What to Test

- **Core:** Element factories, ID generation, serialization
- **Adapter:** Code generation output (snapshot tests), coordinate inversion
- **Renderer:** Component rendering, store actions (unit tests)

## Code Style

- **TypeScript strict mode** — avoid `any`.
- **Prettier** handles formatting — don't fight it.
- **ESLint** catches logical errors — fix all warnings.
- **React components:** PascalCase, one per file.
- **Hooks:** `use` prefix, camelCase.

```bash
# Check formatting
pnpm format:check

# Auto-fix formatting
pnpm format

# Lint
pnpm lint
pnpm lint:fix
```

## Questions?

Open a [GitHub Discussion](https://github.com/your-org/pdf-designer/discussions) or file an [Issue](https://github.com/your-org/pdf-designer/issues).

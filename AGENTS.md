# AGENTS.md — PDF Designer

## Commit Rules

### Atomic Commits
- **One commit per task.** Each commit should represent a single, self-contained unit of work.
- **Never mix concerns.** Do not combine feature code with docs, config with tests, or refactoring with new features.
- **Each commit must leave the project in a buildable state.** No broken builds between commits.

### Commit Message Format
Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]
```

**Types:**
- `feat` — New feature
- `fix` — Bug fix
- `docs` — Documentation only
- `chore` — Build, config, tooling changes
- `refactor` — Code change that neither fixes a bug nor adds a feature
- `test` — Adding or updating tests
- `ci` — CI/CD pipeline changes
- `style` — Code style (formatting, missing semi-colons, etc.)

**Scopes:**
- `core` — `@pdf-designer/core` package
- `renderer` — `@pdf-designer/renderer` package
- `adapter` — `@pdf-designer/adapter-pdf-lib` package
- `extension` — `@pdf-designer/vscode-extension` package
- `preview-app` — `@pdf-designer/preview-app` package
- No scope for root-level changes

### Examples
```
feat(core): add IR type definitions
feat(renderer): add draggable text element
test(adapter): add generator snapshot tests
chore: configure eslint flat config and prettier
ci: add lint, typecheck, test, build pipeline
docs: add architecture and development guides
```

## Test Requirements

- **Every feature task that adds logic must include tests.**
- Tests live next to source in `src/__tests__/` directories.
- Use **Vitest** as the test runner across all packages.
- Test files follow the pattern: `{module}.test.ts` or `{module}.test.tsx`.
- Run `pnpm test` before pushing — CI will reject broken tests.

## Lint & Format

- Run `pnpm lint` before committing.
- Run `pnpm format:check` to verify formatting.
- ESLint flat config with TypeScript and React support.
- Prettier handles all formatting — do not use ESLint for style rules.

## PR Conventions

- One PR per version milestone (V0.1, V0.2, etc.) or logical feature group.
- PR title follows commit message format: `feat: V0.1 foundation + basic editor`.
- PR description must include:
  - Summary of changes
  - List of tasks completed
  - Screenshots for UI changes
  - Test results

## Branch Strategy

- `main` — stable, always buildable
- `feat/<version>-<description>` — feature branches (e.g., `feat/v0.1-foundation`)
- `fix/<description>` — bug fix branches
- `docs/<description>` — documentation branches

## Code Style

- TypeScript strict mode — no `any` unless absolutely necessary (mark with `// eslint-disable-next-line`).
- Prefer `interface` over `type` for object shapes.
- Use barrel exports (`index.ts`) per package.
- React components: one component per file, PascalCase filenames.
- Hooks: `use` prefix, camelCase filenames.
- Constants: UPPER_SNAKE_CASE.

## Monorepo Rules

- Internal packages use `workspace:*` protocol.
- Shared dev dependencies go in root `package.json`.
- Package-specific dependencies go in the package's own `package.json`.
- Never import across packages except through their public API (`index.ts`).

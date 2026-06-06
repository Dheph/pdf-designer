# Development Guide — PDF Designer

## Environment Setup

### Requirements

| Tool | Version | Install |
|------|---------|---------|
| Node.js | >= 18.0.0 | [nodejs.org](https://nodejs.org/) |
| pnpm | >= 9.0.0 | `npm install -g pnpm` |
| VSCode | >= 1.85 | [code.visualstudio.com](https://code.visualstudio.com/) |

### Initial Setup

```bash
# Clone and install
git clone https://github.com/your-org/pdf-designer.git
cd pdf-designer
pnpm install

# Build all packages (required for cross-package imports)
pnpm build
```

## Running Locally

### Preview App (Recommended for UI development)

The preview app is a standalone Vite dev server that renders the editor without VSCode:

```bash
pnpm --filter @pdf-designer/preview-app dev
# Opens at http://localhost:5173
```

This provides:
- Hot module replacement (HMR)
- Mock VSCode API
- Sample template data

### VSCode Extension

1. Build all packages: `pnpm build`
2. Open the project in VSCode
3. Press `F5` to launch the Extension Development Host
4. Run `PDF Designer: Create Template` from the Command Palette

### Watching for Changes

```bash
# Watch a specific package for changes
pnpm --filter @pdf-designer/core dev
pnpm --filter @pdf-designer/renderer dev

# Watch all packages
pnpm dev
```

## Building

```bash
# Build everything (respects dependency order via Turbo)
pnpm build

# Build a specific package
pnpm --filter @pdf-designer/core build
pnpm --filter @pdf-designer/adapter-pdf-lib build

# Clean all build artifacts
pnpm clean
```

## Testing

```bash
# Run all tests
pnpm test

# Run tests for a specific package
pnpm --filter @pdf-designer/core test
pnpm --filter @pdf-designer/adapter-pdf-lib test

# Watch mode
pnpm test:watch
```

### Writing Tests

Tests live in `src/__tests__/` within each package:

```
packages/core/src/
├── utils/
│   └── defaults.ts
└── __tests__/
    └── defaults.test.ts
```

Example test:

```typescript
import { describe, it, expect } from 'vitest';
import { createTextElement } from '../utils/defaults';

describe('createTextElement', () => {
  it('should create a text element with defaults', () => {
    const el = createTextElement({ x: 100, y: 200 });
    expect(el.type).toBe('text');
    expect(el.x).toBe(100);
    expect(el.y).toBe(200);
    expect(el.fontSize).toBe(14);
  });
});
```

## Linting & Formatting

```bash
# Lint all packages
pnpm lint

# Auto-fix lint issues
pnpm lint:fix

# Check formatting
pnpm format:check

# Fix formatting
pnpm format
```

## Debugging

### Renderer (Preview App)

Use browser DevTools at `http://localhost:5173`:
- React DevTools for component inspection
- Console for Zustand store state: `window.__STORE__`

### VSCode Extension

1. Set breakpoints in `packages/vscode-extension/src/`
2. Press `F5` to launch with debugger attached
3. Use the Debug Console for logging

### Common Issues

| Issue | Solution |
|-------|----------|
| `Cannot find module @pdf-designer/core` | Run `pnpm build` to build dependencies |
| Webview shows blank | Check browser console in webview DevTools (`Ctrl+Shift+I`) |
| Hot reload not working | Restart the Vite dev server |
| TypeScript errors after package changes | Run `pnpm typecheck` to verify, rebuild if needed |

## Package-Specific Notes

### Core

- Zero runtime dependencies by design.
- All types are re-exported from `src/index.ts`.
- Changes here require rebuilding downstream packages.

### Renderer

- Built with Vite for webview compatibility.
- Uses VSCode CSS variables for theme integration.
- React Konva handles canvas rendering — avoid direct DOM manipulation.

### Adapter (pdf-lib)

- Does NOT depend on `pdf-lib` at runtime — it generates code strings.
- Coordinate system inversion: `pdfY = pageHeight - irY`.
- Uses template literals for code generation (no ts-morph).

### VSCode Extension

- Must be built as CommonJS (`format: 'cjs'` in tsup).
- The `vscode` module is external — never bundle it.
- Renderer dist is copied as static assets into the extension bundle.

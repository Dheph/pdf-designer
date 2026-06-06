# PDF Designer

> Visual PDF template designer for VSCode — drag-and-drop editor generating pdf-lib code.

[![CI](https://github.com/your-org/pdf-designer/actions/workflows/ci.yml/badge.svg)](https://github.com/your-org/pdf-designer/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## The Problem

Creating PDFs programmatically is painful:

```ts
// The endless cycle: Code → Generate → Open → Check → Fix → Repeat
page.drawText('Nome', { x: 120, y: 300, size: 14 });
// Wrong position? Change coordinates, regenerate, recheck...
```

**PDF Designer** replaces this with a visual editor inside your IDE:

```
❌  Code → Generate → Open → Verify → Fix Coordinates → Repeat
✅  Drag → Drop → Save
```

## Features

- 🎨 **Visual Canvas** — Drag-and-drop elements on an A4/Letter canvas
- 📐 **Grid & Snap** — Align elements precisely with grid snapping
- 🔍 **Inspector** — Edit properties (position, size, color, font) visually
- 📄 **Code Generation** — Generates clean `pdf-lib` TypeScript code
- 🔄 **Live Preview** — See changes in real-time as you edit
- 🌙 **Theme Integration** — Adapts to your VSCode dark/light theme
- ⌨️ **Keyboard Shortcuts** — Undo, redo, delete, nudge, multi-select

## Quick Start

### Prerequisites

- Node.js >= 18
- pnpm >= 9

### Development Setup

```bash
# Clone the repository
git clone https://github.com/your-org/pdf-designer.git
cd pdf-designer

# Install dependencies
pnpm install

# Build all packages
pnpm build

# Start the preview app (standalone canvas editor)
pnpm --filter @pdf-designer/preview-app dev
```

### VSCode Extension (Development)

```bash
# Build the extension
pnpm --filter @pdf-designer/vscode-extension build

# Press F5 in VSCode to launch Extension Development Host
```

## Architecture

```
pdf-designer/
├── packages/
│   ├── core/              # IR types, utilities, element factories
│   ├── renderer/          # React + Konva canvas editor UI
│   ├── adapter-pdf-lib/   # IR → pdf-lib code generator
│   ├── preview-app/       # Standalone dev server for the editor
│   └── vscode-extension/  # VSCode extension host + webview
├── docs/                  # Architecture, development, IR schema
├── AGENTS.md              # Commit rules, code conventions
├── CONTRIBUTING.md        # How to contribute
└── turbo.json             # Build orchestration
```

### Data Flow

```
User drags element → Canvas (React Konva) → Zustand Store → IR
IR → Adapter → pdf-lib TypeScript code → .template.ts file
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm build` | Build all packages |
| `pnpm dev` | Start dev servers |
| `pnpm test` | Run all tests |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | TypeScript type checking |
| `pnpm format` | Format all files with Prettier |
| `pnpm clean` | Clean all build artifacts |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Language | TypeScript |
| Extension | VSCode Extension API |
| UI Framework | React 18 |
| Canvas | React Konva |
| State | Zustand |
| Build (libs) | tsup |
| Build (apps) | Vite |
| Test | Vitest |
| Orchestration | Turborepo |
| Package Manager | pnpm |

## Roadmap

- [x] **V0.1** — Editor visual, Text, Rectangle
- [ ] **V0.2** — Image, Grid, Snap, Inspector, Toolbar
- [ ] **V0.3** — Preview Data, Variables, pdf-lib adapter
- [ ] **V0.4** — VSCode extension integration
- [ ] **V0.5** — Multiple pages
- [ ] **V0.6** — Partial import of existing templates
- [ ] **V1.0** — Public release, Marketplace, documentation site

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup and guidelines.

## License

MIT — see [LICENSE](LICENSE) for details.

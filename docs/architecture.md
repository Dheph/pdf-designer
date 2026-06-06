# Architecture — PDF Designer

## Overview

PDF Designer is a monorepo consisting of 5 packages that work together to provide a visual PDF template editing experience inside VSCode.

## Package Dependency Graph

```mermaid
graph TD
    CORE["@pdf-designer/core"]
    RENDERER["@pdf-designer/renderer"]
    ADAPTER["@pdf-designer/adapter-pdf-lib"]
    PREVIEW["@pdf-designer/preview-app"]
    EXTENSION["@pdf-designer/vscode-extension"]

    CORE --> RENDERER
    CORE --> ADAPTER
    RENDERER --> PREVIEW
    CORE --> PREVIEW
    RENDERER --> EXTENSION
    ADAPTER --> EXTENSION
    CORE --> EXTENSION
```

## Package Responsibilities

### `@pdf-designer/core`

**Zero runtime dependencies.** This is the shared foundation.

- **IR Types** (`types/template.ts`): Intermediate Representation for PDF templates. All element types (Text, Rect, Line, Image), page definitions, and template metadata.
- **Messages** (`types/messages.ts`): Type-safe protocol for VSCode extension ↔ webview communication via `postMessage`.
- **Utilities** (`utils/`): Element factories (`createTextElement`, etc.), ID generation, default page sizes.
- **Template** (`template.ts`): `definePdfTemplate()` identity function for type safety.

### `@pdf-designer/renderer`

**React application** that runs inside the VSCode webview (or standalone in preview-app).

- **Canvas** (`Canvas.tsx`): Main React Konva `<Stage>` with zoom, pan, element rendering, selection, and transformation.
- **Element Nodes** (`elements/*.tsx`): Individual Konva components for each element type (Text, Rect, Line, Image) with drag/resize behavior.
- **UI Panels** (`Inspector.tsx`, `Toolbar.tsx`, `ElementTree.tsx`): Property editing, element actions, and layer management.
- **Store** (`store/editor-store.ts`): Zustand store managing template state, selection, viewport, history (undo/redo).
- **Hooks** (`hooks/`): Snap-to-grid, keyboard shortcuts, VSCode messaging bridge.

### `@pdf-designer/adapter-pdf-lib`

**Code generator** that converts IR ↔ pdf-lib TypeScript code.

- **Generator** (`generator.ts`): IR → pdf-lib code (handles Y-axis coordinate inversion).
- **Serializer** (`serializer.ts`): IR → `.template.ts` file format.
- **Deserializer** (`deserializer.ts`): `.template.ts` → IR (regex-based for V1, ts-morph for V0.6+).

### `@pdf-designer/preview-app`

**Standalone Vite dev server** for developing and testing the renderer outside VSCode. Mocks the VSCode API and loads sample templates.

### `@pdf-designer/vscode-extension`

**VSCode extension host** that integrates everything.

- **Commands** (`commands/`): `Create Template`, `Open Template`.
- **Webview** (`webview/`): Panel manager, HTML generator with CSP, message routing.
- **Auto-save**: Debounced template persistence on every canvas change.

## Data Flow

### Creating a Template

```
User runs "Create Template" command
  → extension creates .template.ts + .preview.json
  → extension opens WebviewPanel
  → renderer loads with empty template
  → user adds/moves elements on canvas
  → Zustand store updates
  → debounced postMessage → extension host
  → adapter serializes IR → .template.ts
  → adapter generates pdf-lib code → .generated.ts
```

### Opening a Template

```
User runs "Open Template" command (or clicks .template.ts)
  → extension reads .template.ts file
  → adapter deserializes → IR
  → postMessage → renderer
  → Zustand store loads template
  → Canvas renders all elements
```

## Coordinate System

The IR uses a **top-left origin** coordinate system (matching HTML/Canvas conventions):

```
(0,0) ──────────── (width, 0)
  │                     │
  │    PDF Page         │
  │                     │
(0, height) ──── (width, height)
```

When generating pdf-lib code, the adapter inverts Y:

```typescript
// IR: y = 200 (200pt from top)
// pdf-lib: y = pageHeight - 200 = 642 (642pt from bottom)
const pdfY = page.height - element.y;
```

## State Management

Zustand store structure:

```
EditorState
├── template: PdfTemplate        # The actual template data (IR)
├── previewData: Record          # Preview data for variables
├── currentPageIndex: number     # Active page
├── selectedIds: string[]        # Currently selected elements
├── hoveredId: string | null     # Element under cursor
├── zoom: number                 # Canvas zoom level
├── panX, panY: number           # Canvas pan offset
├── showGrid: boolean            # Grid visibility
├── snapToGrid: boolean          # Snap behavior
├── gridSize: number             # Grid spacing in points
├── history: PdfTemplate[]       # Undo/redo stack
└── historyIndex: number         # Current position in history
```

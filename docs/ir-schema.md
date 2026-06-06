# IR Schema — Intermediate Representation

The Intermediate Representation (IR) is the internal data format used by PDF Designer. It is library-agnostic and serves as the bridge between the visual editor and code generation adapters.

## Coordinate System

The IR uses a **top-left origin** coordinate system:

- `(0, 0)` is the **top-left** corner of the page.
- `x` increases to the **right**.
- `y` increases **downward**.
- All values are in **points** (1 point = 1/72 inch).

This matches HTML Canvas / CSS conventions and differs from pdf-lib's bottom-left origin.

## Page Sizes

Standard page sizes in points:

| Name | Width | Height |
|------|-------|--------|
| A4 | 595 | 842 |
| Letter | 612 | 792 |
| Legal | 612 | 1008 |
| A3 | 842 | 1191 |
| A5 | 420 | 595 |

## Template

```typescript
interface PdfTemplate {
  pages: PdfPage[];
  metadata?: TemplateMetadata;
}

interface TemplateMetadata {
  name?: string;
  description?: string;
  version?: string;
  createdAt?: string;
  updatedAt?: string;
}
```

## Page

```typescript
interface PdfPage {
  width: number;    // Page width in points
  height: number;   // Page height in points
  elements: PdfElement[];
}
```

## Elements

All elements share a common base:

```typescript
interface BaseElement {
  id: string;          // Unique identifier (nanoid)
  type: string;        // Discriminator: 'text' | 'rect' | 'line' | 'image'
  x: number;           // X position from left edge
  y: number;           // Y position from top edge
  rotation?: number;   // Rotation in degrees (0-360)
  opacity?: number;    // 0.0 (transparent) to 1.0 (opaque)
  locked?: boolean;    // Prevent selection/dragging
  name?: string;       // User-assigned label for the layer panel
}
```

### Text Element

```typescript
interface TextElement extends BaseElement {
  type: 'text';
  text: string;                              // Plain text or template variable: {{var}}
  fontSize: number;                          // Size in points
  fontFamily: string;                        // Font name (e.g., 'Helvetica')
  color: string;                             // Hex color (e.g., '#000000')
  alignment?: 'left' | 'center' | 'right';  // Text alignment
  maxWidth?: number;                         // Max width for text wrapping
}
```

**Default values:**
- `fontSize`: 14
- `fontFamily`: 'Helvetica'
- `color`: '#000000'
- `alignment`: 'left'

### Rectangle Element

```typescript
interface RectElement extends BaseElement {
  type: 'rect';
  width: number;          // Rectangle width
  height: number;         // Rectangle height
  fillColor?: string;     // Fill color (hex)
  borderColor?: string;   // Border color (hex)
  borderWidth?: number;   // Border width in points
  cornerRadius?: number;  // Corner radius for rounded rectangles
}
```

**Default values:**
- `width`: 100
- `height`: 50
- `fillColor`: '#e0e0e0'
- `borderColor`: '#333333'
- `borderWidth`: 1
- `cornerRadius`: 0

### Line Element

```typescript
interface LineElement extends BaseElement {
  type: 'line';
  endX: number;          // End X position
  endY: number;          // End Y position
  strokeColor: string;   // Line color (hex)
  strokeWidth: number;   // Line thickness in points
}
```

**Default values:**
- `strokeColor`: '#000000'
- `strokeWidth`: 1

### Image Element

```typescript
interface ImageElement extends BaseElement {
  type: 'image';
  width: number;    // Display width
  height: number;   // Display height
  src: string;      // Image source (relative path or URL)
}
```

**Default values:**
- `width`: 100
- `height`: 100

## Union Type

```typescript
type PdfElement = TextElement | RectElement | LineElement | ImageElement;
```

## Template Variables

Text elements support template variables using double-brace syntax:

```
{{customer.name}}
{{invoice.total}}
{{company.address}}
```

Variables are resolved from a separate **preview data** file (`.preview.json`) during rendering, but preserved as-is in generated code.

## Preview Data Format

```json
{
  "customer": {
    "name": "João Silva",
    "email": "joao@example.com"
  },
  "invoice": {
    "total": "R$ 1.250,00",
    "date": "2024-01-15"
  }
}
```

## File Format

Templates are saved as TypeScript files:

```typescript
import { definePdfTemplate } from '@pdf-designer/core';

export default definePdfTemplate({
  pages: [
    {
      width: 595,
      height: 842,
      elements: [
        {
          id: 'el_abc123',
          type: 'text',
          x: 100,
          y: 200,
          text: '{{customer.name}}',
          fontSize: 14,
          fontFamily: 'Helvetica',
          color: '#000000',
        },
      ],
    },
  ],
});
```

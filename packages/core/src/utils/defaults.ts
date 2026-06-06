import type {
  PdfTemplate,
  PdfPage,
  TextElement,
  RectElement,
  LineElement,
  ImageElement,
  StackElement,
} from '../types/template';
import { generateId } from './id';

// --- Page Sizes (in points) ---

export const PAGE_SIZES = {
  A4: { width: 595, height: 842 },
  LETTER: { width: 612, height: 792 },
  LEGAL: { width: 612, height: 1008 },
  A3: { width: 842, height: 1191 },
  A5: { width: 420, height: 595 },
} as const;

// --- Element Factories ---

export function createTextElement(
  overrides: Partial<TextElement> & { x: number; y: number },
): TextElement {
  return {
    id: generateId(),
    type: 'text',
    text: 'Text',
    fontSize: 14,
    fontFamily: 'Helvetica',
    color: '#000000',
    alignment: 'left',
    ...overrides,
  };
}

export function createRectElement(
  overrides: Partial<RectElement> & { x: number; y: number },
): RectElement {
  return {
    id: generateId(),
    type: 'rect',
    width: 100,
    height: 50,
    fillColor: '#e0e0e0',
    borderColor: '#333333',
    borderWidth: 1,
    cornerRadius: 0,
    ...overrides,
  };
}

export function createLineElement(
  overrides: Partial<LineElement> & { x: number; y: number },
): LineElement {
  return {
    id: generateId(),
    type: 'line',
    endX: overrides.x + 100,
    endY: overrides.y,
    strokeColor: '#000000',
    strokeWidth: 1,
    ...overrides,
  };
}

export function createImageElement(
  overrides: Partial<ImageElement> & { x: number; y: number },
): ImageElement {
  return {
    id: generateId(),
    type: 'image',
    width: 100,
    height: 100,
    src: '',
    ...overrides,
  };
}

export function createStackElement(
  overrides: Partial<StackElement> & { x: number; y: number },
): StackElement {
  return {
    id: generateId(),
    type: 'stack',
    direction: 'column',
    gap: 10,
    children: [],
    ...overrides,
  };
}

// --- Page & Template Factories ---

export function createDefaultPage(
  size: keyof typeof PAGE_SIZES = 'A4',
): PdfPage {
  return {
    ...PAGE_SIZES[size],
    elements: [],
  };
}

export function createEmptyTemplate(
  size: keyof typeof PAGE_SIZES = 'A4',
): PdfTemplate {
  return {
    pages: [createDefaultPage(size)],
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  };
}

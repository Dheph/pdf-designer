/**
 * Core Intermediate Representation (IR) types for PDF Designer.
 *
 * Coordinate system: top-left origin (0,0).
 * All measurements are in points (1pt = 1/72 inch).
 */

// --- Template ---

export interface PdfTemplate {
  pages: PdfPage[];
  metadata?: TemplateMetadata;
}

export interface TemplateMetadata {
  name?: string;
  description?: string;
  version?: string;
  createdAt?: string;
  updatedAt?: string;
}

// --- Page ---

export interface PdfPage {
  /** Page width in points */
  width: number;
  /** Page height in points */
  height: number;
  /** Elements on this page */
  elements: PdfElement[];
}

// --- Elements ---

export interface BaseElement {
  /** Unique element identifier */
  id: string;
  /** Element type discriminator */
  type: string;
  /** X position from left edge (points) */
  x: number;
  /** Y position from top edge (points) */
  y: number;
  /** Rotation in degrees (0-360) */
  rotation?: number;
  /** Opacity: 0.0 (transparent) to 1.0 (opaque) */
  opacity?: number;
  /** Prevent selection and dragging */
  locked?: boolean;
  /** User-friendly label for the layers panel */
  name?: string;
}

export interface TextElement extends BaseElement {
  type: 'text';
  /** Plain text content or template variable (e.g., {{customer.name}}) */
  text: string;
  /** Font size in points */
  fontSize: number;
  /** Font family name */
  fontFamily: string;
  /** Text color in hex (e.g., '#000000') */
  color: string;
  /** Text alignment */
  alignment?: 'left' | 'center' | 'right';
  /** Maximum width for text wrapping (points) */
  maxWidth?: number;
}

export interface RectElement extends BaseElement {
  type: 'rect';
  /** Rectangle width in points */
  width: number;
  /** Rectangle height in points */
  height: number;
  /** Fill color in hex */
  fillColor?: string;
  /** Border color in hex */
  borderColor?: string;
  /** Border width in points */
  borderWidth?: number;
  /** Corner radius for rounded rectangles */
  cornerRadius?: number;
}

export interface LineElement extends BaseElement {
  type: 'line';
  /** End X position (points) */
  endX: number;
  /** End Y position (points) */
  endY: number;
  /** Stroke color in hex */
  strokeColor: string;
  /** Stroke width in points */
  strokeWidth: number;
}

export interface ImageElement extends BaseElement {
  type: 'image';
  /** Display width in points */
  width: number;
  /** Display height in points */
  height: number;
  /** Image source: relative path or URL */
  src: string;
}

/** Union type of all supported elements */
export type PdfElement = TextElement | RectElement | LineElement | ImageElement;

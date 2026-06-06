// Types
export type {
  PdfTemplate,
  PdfPage,
  PdfElement,
  BaseElement,
  TextElement,
  RectElement,
  LineElement,
  ImageElement,
  TemplateMetadata,
} from './types/template';

export type { HostMessage, WebviewMessage } from './types/messages';

// Utilities
export { generateId } from './utils/id';
export {
  createTextElement,
  createRectElement,
  createLineElement,
  createImageElement,
  createDefaultPage,
  createEmptyTemplate,
  PAGE_SIZES,
} from './utils/defaults';

// Template
export { definePdfTemplate } from './template';

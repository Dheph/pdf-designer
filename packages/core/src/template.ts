import type { PdfTemplate } from './types/template';

/**
 * Define a PDF template with type safety.
 *
 * This is an identity function that provides TypeScript type checking
 * for template definitions. It also serves as a marker for the
 * extension to recognize template files.
 *
 * @example
 * ```ts
 * export default definePdfTemplate({
 *   pages: [{
 *     width: 595,
 *     height: 842,
 *     elements: [
 *       { id: 'el_1', type: 'text', x: 100, y: 200, text: 'Hello', fontSize: 14, fontFamily: 'Helvetica', color: '#000000' }
 *     ]
 *   }]
 * });
 * ```
 */
export function definePdfTemplate(template: PdfTemplate): PdfTemplate {
  return template;
}

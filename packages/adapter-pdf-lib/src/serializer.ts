import type { PdfTemplate } from '@pdf-designer/core';

/**
 * Serialize an IR template to a .template.ts file string.
 */
export function serializeTemplate(template: PdfTemplate): string {
  const json = JSON.stringify(template, null, 2);

  return `import { definePdfTemplate } from '@pdf-designer/core';

export default definePdfTemplate(${json});
`;
}

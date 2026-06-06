import type { PdfTemplate } from '@pdf-designer/core';



/**
 * Generate full pdf-lib TypeScript code from an IR template.
 */
export function generatePdfLibCode(template: PdfTemplate): string {
  const templateJson = JSON.stringify(template, null, 2);

  let code = `import { renderTemplateToPdf } from '@pdf-designer/adapter-pdf-lib';\n`;
  code += `import type { PdfTemplate } from '@pdf-designer/core';\n\n`;
  
  code += `const TEMPLATE: PdfTemplate = ${templateJson};\n\n`;

  code += `export async function generatePdf(data: Record<string, any> = {}) {\n`;
  code += `  return renderTemplateToPdf(TEMPLATE, data);\n`;
  code += `}\n`;

  return code;
}

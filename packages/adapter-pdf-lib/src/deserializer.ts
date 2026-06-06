import type { PdfTemplate } from '@pdf-designer/core';

/**
 * Deserialize a .template.ts file string back to IR.
 *
 * V1 approach: Extract the JSON object from the definePdfTemplate() call
 * using regex + JSON.parse. This works for templates created by our serializer.
 *
 * V0.6+ will use ts-morph for full AST parsing to support hand-edited templates.
 */
export function deserializeTemplate(content: string): PdfTemplate {
  // Match the object literal inside definePdfTemplate(...)
  const match = content.match(/definePdfTemplate\(([\s\S]*)\);?\s*$/);

  if (!match || !match[1]) {
    throw new Error('Could not find definePdfTemplate() call in template file');
  }

  try {
    const template = JSON.parse(match[1].trim()) as PdfTemplate;

    // Validate basic structure
    if (!template.pages || !Array.isArray(template.pages)) {
      throw new Error('Invalid template: missing pages array');
    }

    return template;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(
        'Could not parse template. The template may contain JavaScript expressions ' +
          'that require ts-morph parsing (planned for V0.6).',
      );
    }
    throw error;
  }
}

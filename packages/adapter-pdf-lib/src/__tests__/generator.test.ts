import { describe, it, expect } from 'vitest';
import { generatePdfLibCode } from '../generator';
import type { PdfTemplate } from '@pdf-designer/core';

describe('generatePdfLibCode', () => {
  it('should generate code that imports renderTemplateToPdf', () => {
    const template: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'el_1',
              type: 'text',
              x: 100,
              y: 200,
              text: 'Hello World',
              fontSize: 14,
              fontFamily: 'Helvetica',
              color: '#000000',
            },
          ],
        },
      ],
    };

    const code = generatePdfLibCode(template);

    expect(code).toContain("import { renderTemplateToPdf } from '@pdf-designer/adapter-pdf-lib'");
    expect(code).toContain('export async function generatePdf');
    expect(code).toContain('return renderTemplateToPdf(TEMPLATE, data)');
  });

  it('should embed the JSON template correctly', () => {
    const template: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'el_2',
              type: 'rect',
              x: 50,
              y: 100,
              width: 200,
              height: 100,
              fillColor: '#ff0000',
              borderColor: '#000000',
              borderWidth: 2,
            },
          ],
        },
      ],
    };

    const code = generatePdfLibCode(template);

    expect(code).toContain('const TEMPLATE: PdfTemplate = {');
    expect(code).toContain('"id": "el_2"');
    expect(code).toContain('"fillColor": "#ff0000"');
  });

  it('should handle template with layout elements', () => {
    const template: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'grid1',
              type: 'grid',
              columns: 2,
              gap: 10,
              children: [
                {
                  id: 'el_3',
                  type: 'text',
                  text: '{{customer.name}}',
                  fontSize: 12,
                  fontFamily: 'Helvetica',
                  color: '#000000'
                }
              ]
            } as any
          ],
        },
      ],
    };

    const code = generatePdfLibCode(template);

    expect(code).toContain('"type": "grid"');
    expect(code).toContain('"columns": 2');
    expect(code).toContain('"{{customer.name}}"');
  });
});

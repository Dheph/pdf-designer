import { describe, it, expect } from 'vitest';
import { generatePdfLibCode } from '../generator';
import type { PdfTemplate } from '@pdf-designer/core';

describe('generatePdfLibCode', () => {
  it('should import only from pdf-lib, NOT from @pdf-designer/*', () => {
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

    expect(code).toContain("from 'pdf-lib'");
    expect(code).not.toContain('@pdf-designer');
    expect(code).not.toContain('renderTemplateToPdf');
    expect(code).toContain('export async function generatePdf');
    expect(code).toContain('PDFDocument.create()');
  });

  it('should generate TemplateData interface from {{variables}}', () => {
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
              text: '{{customerName}}',
              fontSize: 14,
              fontFamily: 'Helvetica',
              color: '#000000',
            },
            {
              id: 'el_2',
              type: 'text',
              x: 100,
              y: 230,
              text: 'Date: {{visitDate}}',
              fontSize: 12,
              fontFamily: 'Helvetica',
              color: '#333333',
            },
          ],
        },
      ],
    };

    const code = generatePdfLibCode(template);

    expect(code).toContain('export interface TemplateData');
    expect(code).toContain('customerName?:');
    expect(code).toContain('visitDate?:');
    expect(code).toContain('data: TemplateData');
  });

  it('should emit drawText calls with correct coordinates', () => {
    const template: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'el_1',
              type: 'text',
              x: 50,
              y: 100,
              text: 'Static text',
              fontSize: 16,
              fontFamily: 'Helvetica',
              color: '#000000',
            },
          ],
        },
      ],
    };

    const code = generatePdfLibCode(template);

    expect(code).toContain('drawText');
    expect(code).toContain('x: 50');
    // y should be inverted: 842 - 100 = 742
    expect(code).toContain('y: 742');
    expect(code).toContain('size: 16');
  });

  it('should handle visibleIf as if guard', () => {
    const template: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'el_1',
              type: 'text',
              x: 50,
              y: 100,
              text: 'Conditional',
              fontSize: 14,
              fontFamily: 'Helvetica',
              color: '#000000',
              visibleIf: 'data.showTitle',
            },
          ],
        },
      ],
    };

    const code = generatePdfLibCode(template);

    expect(code).toContain('if (data.showTitle)');
    expect(code).toContain('drawText');
  });

  it('should handle Stack elements with yPosition tracking', () => {
    const template: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'stack_1',
              type: 'stack',
              x: 50,
              y: 50,
              direction: 'column',
              gap: 10,
              children: [
                {
                  id: 'el_1',
                  type: 'text',
                  text: '{{title}}',
                  fontSize: 20,
                  fontFamily: 'Helvetica',
                  color: '#000000',
                },
                {
                  id: 'el_2',
                  type: 'text',
                  text: '{{subtitle}}',
                  fontSize: 14,
                  fontFamily: 'Helvetica',
                  color: '#666666',
                },
              ],
            } as any,
          ],
        },
      ],
    };

    const code = generatePdfLibCode(template);

    // Stack should use yPosition tracking
    expect(code).toContain('let yStack_');
    expect(code).toContain('const gap = 10');
    expect(code).toContain('drawText');
    // Should NOT have absolute y values for stack children
    expect(code).toContain('-= 20 + gap'); // fontSize + gap for first text
    expect(code).toContain('-= 14 + gap'); // fontSize + gap for second text
  });

  it('should handle repeatFor as for...of loop', () => {
    const template: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'stack_1',
              type: 'stack',
              x: 50,
              y: 50,
              direction: 'column',
              gap: 10,
              children: [
                {
                  id: 'el_1',
                  type: 'text',
                  text: '{{item.name}}',
                  fontSize: 14,
                  fontFamily: 'Helvetica',
                  color: '#000000',
                  repeatFor: 'item in data.items',
                },
              ],
            } as any,
          ],
        },
      ],
    };

    const code = generatePdfLibCode(template);

    expect(code).toContain('Array.isArray(data.items)');
    expect(code).toContain('for (const item of data.items)');
  });

  it('should handle image elements with fetch + embed code', () => {
    const template: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'img_1',
              type: 'image',
              x: 50,
              y: 50,
              width: 200,
              height: 150,
              src: '{{logoUrl}}',
            },
          ],
        },
      ],
    };

    const code = generatePdfLibCode(template);

    expect(code).toContain('embedPng');
    expect(code).toContain('embedJpg');
    expect(code).toContain('drawImage');
  });
});

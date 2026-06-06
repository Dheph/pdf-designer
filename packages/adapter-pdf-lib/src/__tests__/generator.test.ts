import { describe, it, expect } from 'vitest';
import { generatePdfLibCode } from '../generator';
import type { PdfTemplate } from '@pdf-designer/core';

describe('generatePdfLibCode', () => {
  it('should generate code for a text element', () => {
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

    expect(code).toContain("import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'");
    expect(code).toContain('page1.drawText');
    expect(code).toContain('Hello World');
    expect(code).toContain('x: 100');
    // Y should be inverted: 842 - 200 = 642
    expect(code).toContain('y: 642');
    expect(code).toContain('size: 14');
  });

  it('should generate code for a rectangle element', () => {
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

    expect(code).toContain('page1.drawRectangle');
    expect(code).toContain('x: 50');
    // Y inverted: 842 - (100 + 100) = 642
    expect(code).toContain('y: 642');
    expect(code).toContain('width: 200');
    expect(code).toContain('height: 100');
    expect(code).toContain('rgb(1.000, 0.000, 0.000)');
  });

  it('should generate code for a line element', () => {
    const template: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'el_3',
              type: 'line',
              x: 0,
              y: 0,
              endX: 100,
              endY: 100,
              strokeColor: '#000000',
              strokeWidth: 1,
            },
          ],
        },
      ],
    };

    const code = generatePdfLibCode(template);

    expect(code).toContain('page1.drawLine');
    expect(code).toContain('start:');
    expect(code).toContain('end:');
    expect(code).toContain('thickness: 1');
  });

  it('should generate code for an image element', () => {
    const template: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'el_img',
              type: 'image',
              x: 10,
              y: 20,
              width: 100,
              height: 50,
              src: 'https://example.com/image.png',
            },
          ],
        },
      ],
    };

    const code = generatePdfLibCode(template);

    expect(code).toContain('// Image: https://example.com/image.png');
    expect(code).toContain('// page.drawImage');
    expect(code).toContain('//   width: 100,');
    expect(code).toContain('//   height: 50,');
  });

  it('should handle template variables', () => {
    const template: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'el_4',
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
    };

    const code = generatePdfLibCode(template);

    expect(code).toContain('data.customer.name');
  });

  it('should handle multiple pages', () => {
    const template: PdfTemplate = {
      pages: [
        { width: 595, height: 842, elements: [] },
        { width: 595, height: 842, elements: [] },
      ],
    };

    const code = generatePdfLibCode(template);

    expect(code).toContain('page1');
    expect(code).toContain('page2');
    expect(code).toContain('// Page 1');
    expect(code).toContain('// Page 2');
  });

  it('should handle empty template', () => {
    const template: PdfTemplate = { pages: [] };
    const code = generatePdfLibCode(template);

    expect(code).toContain('import');
    expect(code).toContain('return doc.save()');
  });
});

import { describe, it, expect } from 'vitest';
import { definePdfTemplate } from '../template';
import type { PdfTemplate } from '../types/template';

describe('definePdfTemplate', () => {
  it('should return the same template object', () => {
    const input: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'el_test1',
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

    const result = definePdfTemplate(input);
    expect(result).toBe(input);
    expect(result).toEqual(input);
  });

  it('should preserve all element types', () => {
    const input: PdfTemplate = {
      pages: [
        {
          width: 595,
          height: 842,
          elements: [
            {
              id: 'el_text',
              type: 'text',
              x: 10,
              y: 20,
              text: 'Test',
              fontSize: 12,
              fontFamily: 'Helvetica',
              color: '#000000',
            },
            {
              id: 'el_rect',
              type: 'rect',
              x: 50,
              y: 60,
              width: 100,
              height: 50,
            },
            {
              id: 'el_line',
              type: 'line',
              x: 0,
              y: 0,
              endX: 100,
              endY: 100,
              strokeColor: '#ff0000',
              strokeWidth: 2,
            },
            {
              id: 'el_image',
              type: 'image',
              x: 200,
              y: 300,
              width: 150,
              height: 100,
              src: '/logo.png',
            },
          ],
        },
      ],
    };

    const result = definePdfTemplate(input);
    expect(result.pages[0].elements).toHaveLength(4);
    expect(result.pages[0].elements[0].type).toBe('text');
    expect(result.pages[0].elements[1].type).toBe('rect');
    expect(result.pages[0].elements[2].type).toBe('line');
    expect(result.pages[0].elements[3].type).toBe('image');
  });

  it('should handle empty templates', () => {
    const input: PdfTemplate = {
      pages: [],
    };

    const result = definePdfTemplate(input);
    expect(result.pages).toEqual([]);
  });

  it('should preserve metadata', () => {
    const input: PdfTemplate = {
      pages: [{ width: 595, height: 842, elements: [] }],
      metadata: {
        name: 'Invoice',
        description: 'Invoice template',
        version: '1.0.0',
      },
    };

    const result = definePdfTemplate(input);
    expect(result.metadata?.name).toBe('Invoice');
    expect(result.metadata?.description).toBe('Invoice template');
    expect(result.metadata?.version).toBe('1.0.0');
  });
});

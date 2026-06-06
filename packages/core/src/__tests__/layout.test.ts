import { describe, it, expect } from 'vitest';
import { LayoutEngine } from '../layout/engine';
import type { PdfTemplate, StackElement, GridElement } from '../types/template';

describe('LayoutEngine', () => {
  it('should evaluate visibleIf conditions', () => {
    const template: PdfTemplate = {
      pages: [{
        width: 595, height: 842,
        elements: [
          { id: '1', type: 'text', text: 'Always visible', x: 0, y: 0, fontSize: 12, fontFamily: 'Helvetica', color: '#000000' },
          { id: '2', type: 'text', text: 'Hidden', visibleIf: 'data.showHidden', x: 0, y: 0, fontSize: 12, fontFamily: 'Helvetica', color: '#000000' },
          { id: '3', type: 'text', text: 'Shown', visibleIf: 'data.showShown', x: 0, y: 0, fontSize: 12, fontFamily: 'Helvetica', color: '#000000' }
        ]
      }]
    };

    const resolved = LayoutEngine.resolve(template, { showHidden: false, showShown: true });
    expect(resolved[0].elements.length).toBe(2);
    expect(resolved[0].elements.map(e => (e as any).text)).toEqual(['Always visible', 'Shown']);
  });

  it('should evaluate repeatFor conditions', () => {
    const template: PdfTemplate = {
      pages: [{
        width: 595, height: 842,
        elements: [
          { id: '1', type: 'text', text: 'Item: {{item.name}}', repeatFor: 'item in data.items', x: 0, y: 0, fontSize: 12, fontFamily: 'Helvetica', color: '#000000' }
        ]
      }]
    };

    const data = {
      items: [{ name: 'A' }, { name: 'B' }, { name: 'C' }]
    };

    const resolved = LayoutEngine.resolve(template, data);
    expect(resolved[0].elements.length).toBe(3);
    expect((resolved[0].elements[0] as any).text).toBe('Item: A');
    expect((resolved[0].elements[1] as any).text).toBe('Item: B');
    expect((resolved[0].elements[2] as any).text).toBe('Item: C');
  });

  it('should flow elements in a stack', () => {
    const template: PdfTemplate = {
      pages: [{
        width: 595, height: 842,
        elements: [
          {
            id: 'stack1',
            type: 'stack',
            direction: 'column',
            gap: 10,
            x: 100,
            y: 50,
            children: [
              { id: 'c1', type: 'rect', width: 100, height: 20, x: 0, y: 0 },
              { id: 'c2', type: 'rect', width: 100, height: 30, x: 0, y: 0 },
              { id: 'c3', type: 'rect', width: 100, height: 40, x: 0, y: 0 },
            ]
          } as StackElement
        ]
      }]
    };

    const resolved = LayoutEngine.resolve(template, {});
    // Stack is flattened
    expect(resolved[0].elements.length).toBe(3);
    
    const [c1, c2, c3] = resolved[0].elements;
    expect(c1.y).toBe(50); // initial stack Y
    expect(c2.y).toBe(50 + 20 + 10); // initial + c1.height + gap = 80
    expect(c3.y).toBe(80 + 30 + 10); // c2.y + c2.height + gap = 120
    
    expect(c1.x).toBe(100);
    expect(c2.x).toBe(100);
    expect(c3.x).toBe(100);
  });

  it('should flow elements in a grid', () => {
    const template: PdfTemplate = {
      pages: [{
        width: 595, height: 842,
        elements: [
          {
            id: 'grid1',
            type: 'grid',
            columns: 2,
            gap: 10,
            x: 10,
            y: 10,
            width: 210, // each col should be (210 - 10) / 2 = 100
            children: [
              { id: 'c1', type: 'rect', height: 20, x: 0, y: 0 },
              { id: 'c2', type: 'rect', height: 30, x: 0, y: 0 },
              { id: 'c3', type: 'rect', height: 20, x: 0, y: 0 },
            ]
          } as GridElement
        ]
      }]
    };

    const resolved = LayoutEngine.resolve(template, {});
    expect(resolved[0].elements.length).toBe(3);
    
    const [c1, c2, c3] = resolved[0].elements;
    
    // Row 1
    expect(c1.x).toBe(10);
    expect(c1.y).toBe(10);
    
    expect(c2.x).toBe(10 + 100 + 10); // 120
    expect(c2.y).toBe(10);
    
    // Row 2
    expect(c3.x).toBe(10);
    expect(c3.y).toBe(10 + 30 + 10); // y + maxRowHeight + gap
  });
});

import { describe, it, expect } from 'vitest';
import {
  createTextElement,
  createRectElement,
  createLineElement,
  createImageElement,
  createDefaultPage,
  createEmptyTemplate,
  PAGE_SIZES,
} from '../utils/defaults';

describe('PAGE_SIZES', () => {
  it('should have A4 dimensions', () => {
    expect(PAGE_SIZES.A4).toEqual({ width: 595, height: 842 });
  });

  it('should have Letter dimensions', () => {
    expect(PAGE_SIZES.LETTER).toEqual({ width: 612, height: 792 });
  });

  it('should have all standard sizes', () => {
    expect(Object.keys(PAGE_SIZES)).toEqual(['A4', 'LETTER', 'LEGAL', 'A3', 'A5']);
  });
});

describe('createTextElement', () => {
  it('should create a text element with required position', () => {
    const el = createTextElement({ x: 100, y: 200 });
    expect(el.type).toBe('text');
    expect(el.x).toBe(100);
    expect(el.y).toBe(200);
  });

  it('should apply default values', () => {
    const el = createTextElement({ x: 0, y: 0 });
    expect(el.text).toBe('Text');
    expect(el.fontSize).toBe(14);
    expect(el.fontFamily).toBe('Helvetica');
    expect(el.color).toBe('#000000');
    expect(el.alignment).toBe('left');
  });

  it('should generate a unique ID', () => {
    const el1 = createTextElement({ x: 0, y: 0 });
    const el2 = createTextElement({ x: 0, y: 0 });
    expect(el1.id).not.toBe(el2.id);
    expect(el1.id).toMatch(/^el_/);
  });

  it('should allow overriding defaults', () => {
    const el = createTextElement({
      x: 50,
      y: 50,
      text: 'Hello',
      fontSize: 24,
      color: '#ff0000',
    });
    expect(el.text).toBe('Hello');
    expect(el.fontSize).toBe(24);
    expect(el.color).toBe('#ff0000');
  });
});

describe('createRectElement', () => {
  it('should create a rect element with defaults', () => {
    const el = createRectElement({ x: 10, y: 20 });
    expect(el.type).toBe('rect');
    expect(el.width).toBe(100);
    expect(el.height).toBe(50);
    expect(el.fillColor).toBe('#e0e0e0');
    expect(el.borderColor).toBe('#333333');
    expect(el.borderWidth).toBe(1);
    expect(el.cornerRadius).toBe(0);
  });

  it('should allow overriding dimensions', () => {
    const el = createRectElement({ x: 0, y: 0, width: 200, height: 100 });
    expect(el.width).toBe(200);
    expect(el.height).toBe(100);
  });
});

describe('createLineElement', () => {
  it('should create a horizontal line by default', () => {
    const el = createLineElement({ x: 50, y: 100 });
    expect(el.type).toBe('line');
    expect(el.endX).toBe(150); // x + 100
    expect(el.endY).toBe(100); // same y
    expect(el.strokeColor).toBe('#000000');
    expect(el.strokeWidth).toBe(1);
  });

  it('should allow custom endpoint', () => {
    const el = createLineElement({ x: 0, y: 0, endX: 200, endY: 300 });
    expect(el.endX).toBe(200);
    expect(el.endY).toBe(300);
  });
});

describe('createImageElement', () => {
  it('should create an image element with defaults', () => {
    const el = createImageElement({ x: 30, y: 40 });
    expect(el.type).toBe('image');
    expect(el.width).toBe(100);
    expect(el.height).toBe(100);
    expect(el.src).toBe('');
  });

  it('should allow setting source', () => {
    const el = createImageElement({ x: 0, y: 0, src: '/images/logo.png' });
    expect(el.src).toBe('/images/logo.png');
  });
});

describe('createDefaultPage', () => {
  it('should create an A4 page by default', () => {
    const page = createDefaultPage();
    expect(page.width).toBe(595);
    expect(page.height).toBe(842);
    expect(page.elements).toEqual([]);
  });

  it('should create a Letter page when specified', () => {
    const page = createDefaultPage('LETTER');
    expect(page.width).toBe(612);
    expect(page.height).toBe(792);
  });
});

describe('createEmptyTemplate', () => {
  it('should create a template with one A4 page', () => {
    const template = createEmptyTemplate();
    expect(template.pages).toHaveLength(1);
    expect(template.pages[0].width).toBe(595);
    expect(template.pages[0].height).toBe(842);
    expect(template.pages[0].elements).toEqual([]);
  });

  it('should include metadata with timestamps', () => {
    const template = createEmptyTemplate();
    expect(template.metadata).toBeDefined();
    expect(template.metadata?.createdAt).toBeDefined();
    expect(template.metadata?.updatedAt).toBeDefined();
  });

  it('should accept a custom page size', () => {
    const template = createEmptyTemplate('LEGAL');
    expect(template.pages[0].width).toBe(612);
    expect(template.pages[0].height).toBe(1008);
  });
});

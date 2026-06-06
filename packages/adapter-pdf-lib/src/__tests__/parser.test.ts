import { describe, it, expect } from 'vitest';
import { parsePdfLibCode } from '../parser';

describe('parsePdfLibCode', () => {
  it('should parse an empty template correctly', () => {
    const code = `
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
export async function generatePdf(data: Record<string, any> = {}) {
  const doc = await PDFDocument.create();
  return doc.save();
}
    `;
    const template = parsePdfLibCode(code);
    expect(template.pages).toHaveLength(0);
  });

  it('should parse a basic page with text elements', () => {
    const code = `
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
export async function generatePdf(data: Record<string, any> = {}) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);

  // Page 1
  const page1 = doc.addPage([595, 842]);
  page1.drawText('Test', {
    x: 100,
    y: 742,
    size: 14,
    font,
    color: rgb(0.000, 0.000, 0.000),
  });
  page1.drawText('Teste Teste', {
    x: 200,
    y: 522,
    size: 29,
    font,
    color: rgb(0.859, 0.078, 0.078),
  });

  return doc.save();
}
    `;
    const template = parsePdfLibCode(code);
    expect(template.pages).toHaveLength(1);
    expect(template.pages[0].width).toBe(595);
    expect(template.pages[0].height).toBe(842);
    
    expect(template.pages[0].elements).toHaveLength(2);
    
    const el1 = template.pages[0].elements[0];
    expect(el1.type).toBe('text');
    if (el1.type === 'text') {
      expect(el1.text).toBe('Test');
      expect(el1.x).toBe(100);
      expect(el1.y).toBe(100); // 842 - 742 = 100
      expect(el1.fontSize).toBe(14);
      expect(el1.color).toBe('#000000');
    }

    const el2 = template.pages[0].elements[1];
    expect(el2.type).toBe('text');
    if (el2.type === 'text') {
      expect(el2.text).toBe('Teste Teste');
      expect(el2.x).toBe(200);
      expect(el2.y).toBe(320); // 842 - 522 = 320
      expect(el2.fontSize).toBe(29);
      expect(el2.color).toBe('#db1414'); // rgb(0.859, 0.078, 0.078) -> ~219, 20, 20 -> #db1414
    }
  });

  it('should parse variable bindings', () => {
    const code = `
  const page1 = doc.addPage([595, 842]);
  page1.drawText(data.customer.name ?? '{{customer.name}}', {
    x: 100,
    y: 742,
    size: 14,
    font,
    color: rgb(0.000, 0.000, 0.000),
  });
    `;
    const template = parsePdfLibCode(code);
    expect(template.pages[0].elements[0].type).toBe('text');
    if (template.pages[0].elements[0].type === 'text') {
      expect(template.pages[0].elements[0].text).toBe('{{customer.name}}');
    }
  });

  it('should parse rect elements', () => {
    const code = `
  const page1 = doc.addPage([595, 842]);
  page1.drawRectangle({
    x: 50,
    y: 700,
    width: 200,
    height: 100,
    color: rgb(1.000, 0.000, 0.000),
    borderColor: rgb(0.000, 1.000, 0.000),
    borderWidth: 2,
  });
    `;
    const template = parsePdfLibCode(code);
    const el = template.pages[0].elements[0];
    expect(el.type).toBe('rect');
    if (el.type === 'rect') {
      expect(el.x).toBe(50);
      expect(el.width).toBe(200);
      expect(el.height).toBe(100);
      expect(el.y).toBe(42); // pageHeight(842) - pdfY(700) - height(100) = 42
      expect(el.fillColor).toBe('#ff0000');
      expect(el.borderColor).toBe('#00ff00');
      expect(el.borderWidth).toBe(2);
    }
  });
});

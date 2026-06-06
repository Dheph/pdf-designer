import type { PdfTemplate, PdfElement, TextElement, RectElement, LineElement, ImageElement } from '@pdf-designer/core';

/**
 * Convert a hex color string to pdf-lib rgb() call.
 */
function hexToRgb(hex: string): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16) / 255;
  const g = parseInt(h.substring(2, 4), 16) / 255;
  const b = parseInt(h.substring(4, 6), 16) / 255;
  return `rgb(${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)})`;
}

/**
 * Invert Y coordinate from top-left origin (IR) to bottom-left origin (pdf-lib).
 */
function invertY(y: number, pageHeight: number): number {
  return pageHeight - y;
}

function generateTextCode(el: TextElement, pageHeight: number): string {
  const y = invertY(el.y, pageHeight);
  const isVariable = el.text.includes('{{');
  const textExpr = isVariable
    ? `data.${el.text.replace(/\{\{([^}]+)\}\}/g, '$1')} ?? '${el.text}'`
    : `'${el.text.replace(/'/g, "\\'")}'`;

  let code = `  page.drawText(${textExpr}, {\n`;
  code += `    x: ${el.x},\n`;
  code += `    y: ${y},\n`;
  code += `    size: ${el.fontSize},\n`;
  code += `    font,\n`;
  code += `    color: ${hexToRgb(el.color)},\n`;
  if (el.maxWidth) {
    code += `    maxWidth: ${el.maxWidth},\n`;
  }
  code += `  });\n`;
  return code;
}

function generateRectCode(el: RectElement, pageHeight: number): string {
  const y = invertY(el.y + el.height, pageHeight); // bottom-left of rect
  let code = `  page.drawRectangle({\n`;
  code += `    x: ${el.x},\n`;
  code += `    y: ${y},\n`;
  code += `    width: ${el.width},\n`;
  code += `    height: ${el.height},\n`;
  if (el.fillColor) {
    code += `    color: ${hexToRgb(el.fillColor)},\n`;
  }
  if (el.borderColor && el.borderWidth) {
    code += `    borderColor: ${hexToRgb(el.borderColor)},\n`;
    code += `    borderWidth: ${el.borderWidth},\n`;
  }
  code += `  });\n`;
  return code;
}

function generateLineCode(el: LineElement, pageHeight: number): string {
  const y1 = invertY(el.y, pageHeight);
  const y2 = invertY(el.endY, pageHeight);
  let code = `  page.drawLine({\n`;
  code += `    start: { x: ${el.x}, y: ${y1} },\n`;
  code += `    end: { x: ${el.endX}, y: ${y2} },\n`;
  code += `    thickness: ${el.strokeWidth},\n`;
  code += `    color: ${hexToRgb(el.strokeColor)},\n`;
  code += `  });\n`;
  return code;
}

function generateImageCode(el: ImageElement, pageHeight: number): string {
  const y = invertY(el.y + el.height, pageHeight);
  let code = `  // Image: ${el.src}\n`;
  code += `  // const imageBytes = await fetch('${el.src}').then(r => r.arrayBuffer());\n`;
  code += `  // const image = await doc.embedPng(imageBytes); // or embedJpg\n`;
  code += `  // page.drawImage(image, {\n`;
  code += `  //   x: ${el.x},\n`;
  code += `  //   y: ${y},\n`;
  code += `  //   width: ${el.width},\n`;
  code += `  //   height: ${el.height},\n`;
  code += `  // });\n`;
  return code;
}

function generateElementCode(el: PdfElement, pageHeight: number): string {
  switch (el.type) {
    case 'text':
      return generateTextCode(el, pageHeight);
    case 'rect':
      return generateRectCode(el, pageHeight);
    case 'line':
      return generateLineCode(el, pageHeight);
    case 'image':
      return generateImageCode(el, pageHeight);
    default:
      return '';
  }
}

/**
 * Generate just the inner visual code for pdf-lib (pages and elements).
 */
export function generatePdfLibInnerCode(template: PdfTemplate): string {
  let code = '';
  for (let i = 0; i < template.pages.length; i++) {
    const page = template.pages[i];
    code += `  // Page ${i + 1}\n`;
    code += `  const page${i + 1} = doc.addPage([${page.width}, ${page.height}]);\n`;

    // Replace 'page' references with 'page1', 'page2', etc.
    for (const el of page.elements) {
      const elCode = generateElementCode(el, page.height);
      code += elCode.replace(/ {2}page\./g, `  page${i + 1}.`);
    }

    code += '\n';
  }
  return code;
}

/**
 * Generate full pdf-lib TypeScript code from an IR template.
 */
export function generatePdfLibCode(template: PdfTemplate): string {
  let code = `import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';\n\n`;
  code += `export async function generatePdf(data: Record<string, any> = {}) {\n`;
  code += `  const doc = await PDFDocument.create();\n`;
  code += `  const font = await doc.embedFont(StandardFonts.Helvetica);\n\n`;

  code += `  // --- PDF DESIGNER BEGIN ---\n`;
  code += generatePdfLibInnerCode(template);
  code += `  // --- PDF DESIGNER END ---\n\n`;

  code += `  return doc.save();\n`;
  code += `}\n`;

  return code;
}

import type { PdfTemplate, PdfElement, TextElement, RectElement, LineElement, ImageElement, StackElement } from '@pdf-designer/core';

/**
 * Extract all {{variable}} paths from a template.
 * Returns unique dot-paths like ['customerName', 'visitDate', 'items'].
 */
function extractVariables(template: PdfTemplate): string[] {
  const vars = new Set<string>();

  function scanText(text: string) {
    const regex = /\{\{([^}]+)\}\}/g;
    let match;
    while ((match = regex.exec(text)) !== null) {
      const path = match[1].trim();
      // Get the root key (e.g. 'customer.name' → 'customer')
      // But also store the full path for nested access
      vars.add(path);
    }
  }

  function scanElement(el: PdfElement) {
    if (el.visibleIf) {
      const cleaned = el.visibleIf.replace(/^data\./, '');
      vars.add(cleaned);
    }
    if (el.repeatFor) {
      const match = el.repeatFor.match(/\w+\s+in\s+([a-zA-Z0-9_.]+)/);
      if (match) {
        const path = match[1].replace(/^data\./, '');
        vars.add(path);
      }
    }
    if (el.type === 'text') {
      scanText((el as TextElement).text);
    }
    if (el.type === 'image') {
      scanText((el as ImageElement).src);
    }
    if (el.type === 'stack') {
      for (const child of (el as StackElement).children) {
        scanElement(child);
      }
    }
  }

  for (const page of template.pages) {
    for (const el of page.elements) {
      scanElement(el);
    }
  }

  return Array.from(vars);
}

/**
 * Generate a TypeScript interface from extracted variable paths.
 */
function generateInterface(variables: string[]): string {
  if (variables.length === 0) {
    return 'export interface TemplateData {\n  [key: string]: unknown;\n}\n';
  }

  // Group into root-level keys
  const rootKeys = new Map<string, string>();
  for (const v of variables) {
    const root = v.split('.')[0];
    if (!rootKeys.has(root)) {
      // If it has dots, it's an object; otherwise it could be string/boolean/array
      if (v.includes('.')) {
        rootKeys.set(root, 'Record<string, unknown>');
      } else {
        rootKeys.set(root, 'unknown');
      }
    }
  }

  let code = 'export interface TemplateData {\n';
  for (const [key, type] of rootKeys) {
    code += `  ${key}?: ${type};\n`;
  }
  code += '}\n';
  return code;
}

/**
 * Convert hex color to rgb() call string.
 */
function hexToRgbCall(hex: string): string {
  const h = hex.replace('#', '');
  const r = (parseInt(h.substring(0, 2), 16) / 255).toFixed(3);
  const g = (parseInt(h.substring(2, 4), 16) / 255).toFixed(3);
  const b = (parseInt(h.substring(4, 6), 16) / 255).toFixed(3);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Convert a text with {{vars}} into a template literal or string.
 */
function textExpression(text: string): string {
  if (!text.includes('{{')) {
    return `'${text.replace(/'/g, "\\'")}'`;
  }

  // Convert {{path}} to ${String(data.path ?? '')}
  const escaped = text
    .replace(/`/g, '\\`')
    .replace(/\{\{([^}]+)\}\}/g, (_match, path: string) => {
      const clean = path.trim();
      const dataPath = clean.startsWith('data.') ? clean : `data.${clean}`;
      return `\${String(${dataPath} ?? '')}`;
    });

  return '`' + escaped + '`';
}

/**
 * Generate a visibleIf guard condition string.
 */
function visibleIfGuard(expr: string): string {
  const cleaned = expr.startsWith('data.') ? expr : `data.${expr}`;
  return cleaned;
}

/**
 * Emit code for a single element at a given indentation level.
 * Returns an array of code lines.
 * `pageVar` is the variable name for the current page (e.g. 'page1').
 * `useYTracking` indicates if the element is inside a stack (uses yPos variable).
 */
function emitElement(
  el: PdfElement,
  pageVar: string,
  indent: string,
  useYTracking: boolean,
  yPosVar: string,
  pageHeight: number,
): string[] {
  const lines: string[] = [];

  // Wrap in visibleIf guard
  const hasVisibleIf = !!el.visibleIf;
  const currentIndent = hasVisibleIf ? indent + '  ' : indent;

  if (hasVisibleIf) {
    lines.push(`${indent}if (${visibleIfGuard(el.visibleIf!)}) {`);
  }

  // Handle repeatFor
  if (el.repeatFor) {
    const match = el.repeatFor.match(/(\w+)\s+in\s+([a-zA-Z0-9_.]+)/);
    if (match) {
      const itemVar = match[1];
      const arrayPath = match[2].startsWith('data.') ? match[2] : `data.${match[2]}`;
      lines.push(`${currentIndent}if (Array.isArray(${arrayPath})) {`);
      lines.push(`${currentIndent}  for (const ${itemVar} of ${arrayPath}) {`);

      // Emit the element body inside the loop (without repeatFor)
      const innerEl = { ...el, repeatFor: undefined };
      const innerLines = emitElementBody(innerEl, pageVar, currentIndent + '    ', useYTracking, yPosVar, pageHeight);
      lines.push(...innerLines);

      lines.push(`${currentIndent}  }`);
      lines.push(`${currentIndent}}`);
    }
  } else {
    const bodyLines = emitElementBody(el, pageVar, currentIndent, useYTracking, yPosVar, pageHeight);
    lines.push(...bodyLines);
  }

  if (hasVisibleIf) {
    lines.push(`${indent}}`);
  }

  return lines;
}

function emitElementBody(
  el: PdfElement,
  pageVar: string,
  indent: string,
  useYTracking: boolean,
  yPosVar: string,
  pageHeight: number,
): string[] {
  const lines: string[] = [];

  switch (el.type) {
    case 'text': {
      const textEl = el as TextElement;
      const text = textExpression(textEl.text);
      const colorRgb = hexToRgbCall(textEl.color);

      if (useYTracking) {
        lines.push(`${indent}${pageVar}.drawText(${text}, {`);
        lines.push(`${indent}  x: ${el.x ?? 0},`);
        lines.push(`${indent}  y: ${yPosVar},`);
        lines.push(`${indent}  size: ${textEl.fontSize},`);
        lines.push(`${indent}  font,`);
        lines.push(`${indent}  color: ${colorRgb},`);
        if (textEl.maxWidth) {
          lines.push(`${indent}  maxWidth: ${textEl.maxWidth},`);
        }
        lines.push(`${indent}});`);
        lines.push(`${indent}${yPosVar} -= ${textEl.fontSize} + gap;`);
      } else {
        const yExpr = pageHeight - (el.y ?? 0);
        lines.push(`${indent}${pageVar}.drawText(${text}, {`);
        lines.push(`${indent}  x: ${el.x ?? 0},`);
        lines.push(`${indent}  y: ${yExpr},`);
        lines.push(`${indent}  size: ${textEl.fontSize},`);
        lines.push(`${indent}  font,`);
        lines.push(`${indent}  color: ${colorRgb},`);
        if (textEl.maxWidth) {
          lines.push(`${indent}  maxWidth: ${textEl.maxWidth},`);
        }
        lines.push(`${indent}});`);
      }
      break;
    }
    case 'rect': {
      const rectEl = el as RectElement;
      const w = rectEl.width;
      const h = rectEl.height;

      if (useYTracking) {
        lines.push(`${indent}${pageVar}.drawRectangle({`);
        lines.push(`${indent}  x: ${el.x ?? 0},`);
        lines.push(`${indent}  y: ${yPosVar} - ${h},`);
        lines.push(`${indent}  width: ${w},`);
        lines.push(`${indent}  height: ${h},`);
      } else {
        const yExpr = pageHeight - (el.y ?? 0) - h;
        lines.push(`${indent}${pageVar}.drawRectangle({`);
        lines.push(`${indent}  x: ${el.x ?? 0},`);
        lines.push(`${indent}  y: ${yExpr},`);
        lines.push(`${indent}  width: ${w},`);
        lines.push(`${indent}  height: ${h},`);
      }
      if (rectEl.fillColor) {
        lines.push(`${indent}  color: ${hexToRgbCall(rectEl.fillColor)},`);
      }
      if (rectEl.borderColor && rectEl.borderWidth) {
        lines.push(`${indent}  borderColor: ${hexToRgbCall(rectEl.borderColor)},`);
        lines.push(`${indent}  borderWidth: ${rectEl.borderWidth},`);
      }
      lines.push(`${indent}});`);
      if (useYTracking) {
        lines.push(`${indent}${yPosVar} -= ${h} + gap;`);
      }
      break;
    }
    case 'line': {
      const lineEl = el as LineElement;
      const colorRgb = hexToRgbCall(lineEl.strokeColor);

      if (useYTracking) {
        lines.push(`${indent}${pageVar}.drawLine({`);
        lines.push(`${indent}  start: { x: ${el.x ?? 0}, y: ${yPosVar} },`);
        lines.push(`${indent}  end: { x: ${lineEl.endX}, y: ${yPosVar} - ${Math.abs((lineEl.endY) - (el.y ?? 0))} },`);
        lines.push(`${indent}  thickness: ${lineEl.strokeWidth},`);
        lines.push(`${indent}  color: ${colorRgb},`);
        lines.push(`${indent}});`);
        lines.push(`${indent}${yPosVar} -= ${lineEl.strokeWidth} + gap;`);
      } else {
        const y1 = pageHeight - (el.y ?? 0);
        const y2 = pageHeight - lineEl.endY;
        lines.push(`${indent}${pageVar}.drawLine({`);
        lines.push(`${indent}  start: { x: ${el.x ?? 0}, y: ${y1} },`);
        lines.push(`${indent}  end: { x: ${lineEl.endX}, y: ${y2} },`);
        lines.push(`${indent}  thickness: ${lineEl.strokeWidth},`);
        lines.push(`${indent}  color: ${colorRgb},`);
        lines.push(`${indent}});`);
      }
      break;
    }
    case 'image': {
      const imgEl = el as ImageElement;
      const src = textExpression(imgEl.src);
      const w = imgEl.width;
      const h = imgEl.height;

      lines.push(`${indent}// Image: ${imgEl.src || '(dynamic)'}`);
      lines.push(`${indent}try {`);
      lines.push(`${indent}  const imgSrc = ${src};`);
      lines.push(`${indent}  if (imgSrc) {`);
      lines.push(`${indent}    const imgResponse = await fetch(imgSrc);`);
      lines.push(`${indent}    const imgBlob = await imgResponse.blob();`);
      lines.push(`${indent}    const imgArrayBuffer = await imgBlob.arrayBuffer();`);
      lines.push(`${indent}    const imgBytes = new Uint8Array(imgArrayBuffer);`);
      lines.push(`${indent}    let embeddedImg;`);
      lines.push(`${indent}    try { embeddedImg = await doc.embedPng(imgBytes); } catch { embeddedImg = await doc.embedJpg(imgBytes); }`);
      if (useYTracking) {
        lines.push(`${indent}    ${pageVar}.drawImage(embeddedImg, {`);
        lines.push(`${indent}      x: ${el.x ?? 0},`);
        lines.push(`${indent}      y: ${yPosVar} - ${h},`);
        lines.push(`${indent}      width: ${w},`);
        lines.push(`${indent}      height: ${h},`);
        lines.push(`${indent}    });`);
        lines.push(`${indent}    ${yPosVar} -= ${h} + gap;`);
      } else {
        const yExpr = pageHeight - (el.y ?? 0) - h;
        lines.push(`${indent}    ${pageVar}.drawImage(embeddedImg, {`);
        lines.push(`${indent}      x: ${el.x ?? 0},`);
        lines.push(`${indent}      y: ${yExpr},`);
        lines.push(`${indent}      width: ${w},`);
        lines.push(`${indent}      height: ${h},`);
        lines.push(`${indent}    });`);
      }
      lines.push(`${indent}  }`);
      lines.push(`${indent}} catch { /* image load failed */ }`);
      break;
    }
    case 'stack': {
      const stackEl = el as StackElement;
      const stackYVar = `yStack_${el.id.replace(/[^a-zA-Z0-9]/g, '_')}`;
      const stackGap = stackEl.gap ?? 10;

      if (useYTracking) {
        // Nested stack: inherit current y position
        lines.push(`${indent}// Stack: ${el.name || el.id}`);
        lines.push(`${indent}let ${stackYVar} = ${yPosVar};`);
        lines.push(`${indent}{`);
        lines.push(`${indent}  const gap = ${stackGap};`);
        for (const child of stackEl.children) {
          const childLines = emitElement(child, pageVar, indent + '  ', true, stackYVar, pageHeight);
          lines.push(...childLines);
        }
        lines.push(`${indent}}`);
        lines.push(`${indent}${yPosVar} = ${stackYVar};`);
      } else {
        // Top-level stack
        const startY = pageHeight - (el.y ?? 0);
        lines.push(`${indent}// Stack: ${el.name || el.id}`);
        lines.push(`${indent}let ${stackYVar} = ${startY};`);
        lines.push(`${indent}{`);
        lines.push(`${indent}  const gap = ${stackGap};`);
        for (const child of stackEl.children) {
          const childLines = emitElement(child, pageVar, indent + '  ', true, stackYVar, pageHeight);
          lines.push(...childLines);
        }
        lines.push(`${indent}}`);
      }
      break;
    }
  }

  return lines;
}

/**
 * Generate full self-contained pdf-lib TypeScript code from an IR template.
 * The output imports only from 'pdf-lib' and has no dependency on @pdf-designer packages.
 */
export function generatePdfLibCode(template: PdfTemplate): string {
  const variables = extractVariables(template);
  const interfaceCode = generateInterface(variables);

  const lines: string[] = [];

  // Imports
  lines.push("import { PDFDocument, rgb, StandardFonts, PageSizes } from 'pdf-lib';");
  lines.push('');

  // Interface
  lines.push(interfaceCode);

  // Main function
  lines.push('export async function generatePdf(data: TemplateData): Promise<Uint8Array> {');
  lines.push('  const doc = await PDFDocument.create();');
  lines.push('  const font = await doc.embedFont(StandardFonts.Helvetica);');
  lines.push('  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);');
  lines.push('');

  for (let i = 0; i < template.pages.length; i++) {
    const page = template.pages[i];
    const pageVar = `page${i + 1}`;

    lines.push(`  // --- Page ${i + 1} ---`);
    lines.push(`  const ${pageVar} = doc.addPage([${page.width}, ${page.height}]);`);
    lines.push('');

    for (const el of page.elements) {
      const elLines = emitElement(el, pageVar, '  ', false, '', page.height);
      lines.push(...elLines);
      lines.push('');
    }
  }

  lines.push('  return await doc.save();');
  lines.push('}');
  lines.push('');

  return lines.join('\n');
}

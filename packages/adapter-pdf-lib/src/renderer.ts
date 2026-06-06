import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { LayoutEngine, type PdfTemplate, type TextElement, type RectElement, type LineElement } from '@pdf-designer/core';

function hexToRgbVals(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16) / 255;
  const g = parseInt(h.substring(2, 4), 16) / 255;
  const b = parseInt(h.substring(4, 6), 16) / 255;
  return [r, g, b];
}

function invertY(y: number, pageHeight: number): number {
  return pageHeight - y;
}

export async function renderTemplateToPdf(template: PdfTemplate, data: Record<string, any> = {}): Promise<Uint8Array> {
  const resolvedPages = LayoutEngine.resolve(template, data);
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);

  for (const resolvedPage of resolvedPages) {
    const page = doc.addPage([resolvedPage.width, resolvedPage.height]);

    for (const el of resolvedPage.elements) {
      // By the time it's here, LayoutEngine has flattened stack/grids and evaluated bindings.
      // x, y, width, height are absolute numbers.
      // text, src are interpolated.
      
      const x = el.x || 0;
      let y = el.y || 0;

      switch (el.type) {
        case 'text': {
          const textEl = el as TextElement;
          y = invertY(y, page.getHeight());
          const [r, g, b] = hexToRgbVals(textEl.color);
          page.drawText(textEl.text, {
            x,
            y,
            size: textEl.fontSize,
            font,
            color: rgb(r, g, b),
            maxWidth: textEl.maxWidth,
          });
          break;
        }
        case 'rect': {
          const rectEl = el as RectElement;
          const rectHeight = (rectEl.height as number) || 0;
          const rectWidth = (rectEl.width as number) || 0;
          y = invertY(y + rectHeight, page.getHeight()); // bottom-left
          
          const options: any = {
            x, y,
            width: rectWidth,
            height: rectHeight,
          };
          if (rectEl.fillColor) {
            const [r, g, b] = hexToRgbVals(rectEl.fillColor);
            options.color = rgb(r, g, b);
          }
          if (rectEl.borderColor && rectEl.borderWidth) {
            const [r, g, b] = hexToRgbVals(rectEl.borderColor);
            options.borderColor = rgb(r, g, b);
            options.borderWidth = rectEl.borderWidth;
          }
          page.drawRectangle(options);
          break;
        }
        case 'line': {
          const lineEl = el as LineElement;
          const y1 = invertY(y, page.getHeight());
          const y2 = invertY(lineEl.endY, page.getHeight());
          const [r, g, b] = hexToRgbVals(lineEl.strokeColor);
          page.drawLine({
            start: { x, y: y1 },
            end: { x: lineEl.endX, y: y2 },
            thickness: lineEl.strokeWidth,
            color: rgb(r, g, b),
          });
          break;
        }
        case 'image': {
          // Note: Full image loading logic is omitted for brevity, but would be implemented here
          // using fetch() and doc.embedPng / doc.embedJpg
          break;
        }
      }
    }
  }

  return await doc.save();
}

import {
  PdfTemplate,
  PdfPage,
  TextElement,
  RectElement,
} from '@pdf-designer/core';

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => {
    const hex = Math.round(n * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function parseRgb(rgbStr: string): string {
  const match = rgbStr.match(/rgb\(([\d.]+),\s*([\d.]+),\s*([\d.]+)\)/);
  if (!match) return '#000000';
  return rgbToHex(parseFloat(match[1]), parseFloat(match[2]), parseFloat(match[3]));
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export function parsePdfLibCode(code: string): PdfTemplate {
  const template: PdfTemplate = {
    pages: [],
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  };

  // 1. Find all pages: doc.addPage([width, height])
  // We'll split the code into page blocks to parse elements per page
  const pageRegex = /(?:const|let|var)\s+(\w+)\s*=\s*doc\.addPage\(\[\s*([\d.]+)\s*,\s*([\d.]+)\s*\]\);/g;
  
  let match;
  const pageMatches: { varName: string; width: number; height: number; startIndex: number }[] = [];
  
  while ((match = pageRegex.exec(code)) !== null) {
    pageMatches.push({
      varName: match[1],
      width: parseFloat(match[2]),
      height: parseFloat(match[3]),
      startIndex: match.index,
    });
  }

  for (let i = 0; i < pageMatches.length; i++) {
    const currentMatch = pageMatches[i];
    const nextMatchIndex = i + 1 < pageMatches.length ? pageMatches[i + 1].startIndex : code.length;
    
    const pageCode = code.substring(currentMatch.startIndex, nextMatchIndex);
    const pageHeight = currentMatch.height;

    const page: PdfPage = {
      width: currentMatch.width,
      height: currentMatch.height,
      elements: [],
    };

    const varName = currentMatch.varName;

    // --- Parse Text Elements ---
    // e.g. page1.drawText('Test', { ... }) or page1.drawText(data.name ?? '{{name}}', { ... })
    const textRegex = new RegExp(
      varName + `\\.drawText\\(([^,]+),\\s*\\{([^}]+)\\}\\)`,
      'g'
    );
    let textMatch;
    while ((textMatch = textRegex.exec(pageCode)) !== null) {
      const textArg = textMatch[1].trim();
      const optionsStr = textMatch[2];

      // Extract text content
      let textContent = '';
      const stringMatch = textArg.match(/['"](.*?)['"]/);
      if (textArg.includes('??')) {
        // Variable binding (e.g. data.x ?? '{{x}}')
        const fallbackMatch = textArg.match(/\?\?\s*['"](.*?)['"]/);
        textContent = fallbackMatch ? fallbackMatch[1] : '';
      } else if (stringMatch) {
        textContent = stringMatch[1];
      }

      // Extract options
      const xMatch = optionsStr.match(/x:\s*([\d.]+)/);
      const yMatch = optionsStr.match(/y:\s*([\d.]+)/);
      const sizeMatch = optionsStr.match(/size:\s*([\d.]+)/);
      const colorMatch = optionsStr.match(/color:\s*(rgb\([^)]+\))/);
      const maxWidthMatch = optionsStr.match(/maxWidth:\s*([\d.]+)/);

      if (xMatch && yMatch) {
        const x = parseFloat(xMatch[1]);
        const pdfY = parseFloat(yMatch[1]);
        const y = pageHeight - pdfY; // Invert Y

        const textEl: TextElement = {
          id: generateId(),
          type: 'text',
          text: textContent,
          x,
          y,
          fontSize: sizeMatch ? parseFloat(sizeMatch[1]) : 12,
          fontFamily: 'Helvetica',
          color: colorMatch ? parseRgb(colorMatch[1]) : '#000000',
        };

        if (maxWidthMatch) {
          textEl.maxWidth = parseFloat(maxWidthMatch[1]);
        }

        page.elements.push(textEl);
      }
    }

    // --- Parse Rect Elements ---
    // e.g. page1.drawRectangle({ ... })
    const rectRegex = new RegExp(
      varName + `\\.drawRectangle\\(\\{([^}]+)\\}\\)`,
      'g'
    );
    let rectMatch;
    while ((rectMatch = rectRegex.exec(pageCode)) !== null) {
      const optionsStr = rectMatch[1];

      const xMatch = optionsStr.match(/x:\s*([\d.]+)/);
      const yMatch = optionsStr.match(/y:\s*([\d.]+)/);
      const wMatch = optionsStr.match(/width:\s*([\d.]+)/);
      const hMatch = optionsStr.match(/height:\s*([\d.]+)/);
      const colorMatch = optionsStr.match(/color:\s*(rgb\([^)]+\))/);
      const borderColorMatch = optionsStr.match(/borderColor:\s*(rgb\([^)]+\))/);
      const borderWidthMatch = optionsStr.match(/borderWidth:\s*([\d.]+)/);

      if (xMatch && yMatch && wMatch && hMatch) {
        const x = parseFloat(xMatch[1]);
        const pdfY = parseFloat(yMatch[1]);
        const w = parseFloat(wMatch[1]);
        const h = parseFloat(hMatch[1]);
        const y = pageHeight - pdfY - h; // Invert Y for rect

        const rectEl: RectElement = {
          id: generateId(),
          type: 'rect',
          x,
          y,
          width: w,
          height: h,
        };

        if (colorMatch) {
          rectEl.fillColor = parseRgb(colorMatch[1]);
        }
        if (borderColorMatch && borderWidthMatch) {
          rectEl.borderColor = parseRgb(borderColorMatch[1]);
          rectEl.borderWidth = parseFloat(borderWidthMatch[1]);
        }

        page.elements.push(rectEl);
      }
    }

    // Sort elements by their appearance in the code (roughly by Y coordinate inverted, or just append)
    // Here we just keep them in the order they were parsed, which groups texts then rects.
    // In a real AST we'd preserve exact order.

    template.pages.push(page);
  }

  return template;
}

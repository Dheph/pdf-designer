import type { PdfTemplate, PdfPage, PdfElement, StackElement, GridElement } from '../types/template';

interface BoxMetrics {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class LayoutEngine {
  /**
   * Resolves a dynamic template and data payload into a static Array of PdfPage,
   * where all elements have absolute coordinates (x, y) and explicit width/height.
   */
  static resolve(template: PdfTemplate, data: Record<string, any>): PdfPage[] {
    const pages: PdfPage[] = [];

    // If template has explicit pages and no masters, just resolve the elements
    if (template.pages && template.pages.length > 0 && !template.pageMasters) {
      for (const page of template.pages) {
        const resolvedElements = this.resolveElements(page.elements, data);
        pages.push({
          width: page.width,
          height: page.height,
          elements: resolvedElements,
        });
      }
      return pages;
    }

    // Advanced: Master Pages handling (Flowing content across multiple pages)
    // Note: A full pagination engine is complex. For now, we evaluate the firstPage master.
    if (template.pageMasters && template.pageMasters.defaultPage) {
      const defaultPage = template.pageMasters.defaultPage;
      const resolvedElements = this.resolveElements(defaultPage.elements, data);
      pages.push({
        width: defaultPage.width,
        height: defaultPage.height,
        elements: resolvedElements,
      });
      // Future: Paginate remaining data content across pages
    }

    return pages;
  }

  /**
   * Evaluates an array of elements against the data payload, computing
   * visibility, repeating items, and calculating layout containers.
   */
  static resolveElements(elements: PdfElement[], data: Record<string, any>, containerMetrics?: BoxMetrics): PdfElement[] {
    let resolved: PdfElement[] = [];

    for (const el of elements) {
      // 1. Evaluate Visibility
      if (el.visibleIf) {
        const isVisible = this.evaluateExpression(el.visibleIf, data);
        if (!isVisible) continue;
      }

      // 2. Evaluate Repeating Elements
      if (el.repeatFor) {
        const match = el.repeatFor.match(/([a-zA-Z0-9_]+)\s+in\s+([a-zA-Z0-9_.]+)/);
        if (match) {
          const itemName = match[1];
          const arrayPath = match[2];
          const arrayData = this.evaluateExpression(arrayPath, data);
          if (Array.isArray(arrayData)) {
            for (let i = 0; i < arrayData.length; i++) {
              const itemData = arrayData[i];
              const contextData = { ...data, [itemName]: itemData, $index: i };
              // Deep clone the element, strip repeatFor to prevent infinite loop
              const clonedEl = JSON.parse(JSON.stringify(el));
              delete clonedEl.repeatFor;
              // Resolve this single element with the new context
              resolved.push(...this.resolveElements([clonedEl], contextData, containerMetrics));
            }
          }
          continue;
        }
      }

      // 3. Evaluate Data Binding inside Text/Images
      const boundEl = JSON.parse(JSON.stringify(el)) as PdfElement;
      if (boundEl.type === 'text') {
        boundEl.text = this.evaluateInterpolation(boundEl.text, data);
      } else if (boundEl.type === 'image') {
        boundEl.src = this.evaluateInterpolation(boundEl.src, data);
      }

      // 4. Resolve Layout Containers
      if (boundEl.type === 'stack') {
        const stackEl = boundEl as StackElement;
        const stackChildren = this.resolveElements(stackEl.children, data, {
          x: stackEl.x || 0,
          y: stackEl.y || 0,
          width: stackEl.width === '100%' || stackEl.width === 'auto' ? (containerMetrics?.width || 595) : (stackEl.width || 0),
          height: stackEl.height === 'auto' ? 0 : (stackEl.height as number || 0),
        });

        // Compute absolute positions for children based on Stack layout
        let currentX = stackEl.x || 0;
        let currentY = stackEl.y || 0;
        let maxCrossSize = 0;

        for (const child of stackChildren) {
          child.x = currentX;
          child.y = currentY;

          // Estimate child bounds (mocking for now, proper text measuring needed)
          const childWidth = child.width === '100%' ? (stackEl.width as number || 500) : (child.width as number || 100);
          const childHeight = child.height === 'auto' ? 20 : (child.height as number || 20);

          if (stackEl.direction === 'column') {
            currentY += childHeight + stackEl.gap;
            maxCrossSize = Math.max(maxCrossSize, childWidth);
          } else {
            currentX += childWidth + stackEl.gap;
            maxCrossSize = Math.max(maxCrossSize, childHeight);
          }
        }

        // We flatten layout elements into their absolute positioned children for the renderer
        resolved.push(...stackChildren);
        continue;
      } else if (boundEl.type === 'grid') {
        const gridEl = boundEl as GridElement;
        const gridChildren = this.resolveElements(gridEl.children, data);
        
        let currentX = gridEl.x || 0;
        let currentY = gridEl.y || 0;
        const cols = gridEl.columns || 1;
        const containerWidth = (gridEl.width === '100%' || gridEl.width === 'auto' ? (containerMetrics?.width || 595) : gridEl.width) as number;
        const colWidth = (containerWidth - (cols - 1) * gridEl.gap) / cols;
        let maxRowHeight = 0;

        for (let i = 0; i < gridChildren.length; i++) {
          const child = gridChildren[i];
          const colIndex = i % cols;
          
          if (i > 0 && colIndex === 0) {
            currentX = gridEl.x || 0;
            currentY += maxRowHeight + gridEl.gap;
            maxRowHeight = 0;
          }

          child.x = currentX;
          child.y = currentY;

          const childHeight = child.height === 'auto' ? 20 : (child.height as number || 20);
          maxRowHeight = Math.max(maxRowHeight, childHeight);

          currentX += colWidth + gridEl.gap;
        }

        resolved.push(...gridChildren);
        continue;
      }

      // 5. Ensure Absolute Position
      if (boundEl.x === undefined) boundEl.x = 0;
      if (boundEl.y === undefined) boundEl.y = 0;

      resolved.push(boundEl);
    }

    return resolved;
  }

  /**
   * Safely evaluates a simple path expression like "customer.name" or "showLogo"
   */
  private static evaluateExpression(expression: string, data: Record<string, any>): any {
    try {
      const parts = expression.split('.');
      if (parts[0] === 'data') {
        parts.shift(); // remove 'data'
      }
      return parts.reduce((acc, part) => acc && acc[part], data);
    } catch (e) {
      return undefined;
    }
  }

  /**
   * Replaces {{variable}} with data values
   */
  private static evaluateInterpolation(text: string, data: Record<string, any>): string {
    if (!text) return text;
    return text.replace(/\{\{([^}]+)\}\}/g, (_, expr) => {
      const val = this.evaluateExpression(expr.trim(), data);
      return val !== undefined ? String(val) : '';
    });
  }
}

import { useRef, useCallback } from 'react';
import { Group, Rect } from 'react-konva';
import type Konva from 'konva';
import type { StackElement, PdfElement } from '@pdf-designer/core';
import { useEditorStore } from '../../store/editor-store';
import { useSnap } from '../../hooks/useSnap';
import { LayoutEngine } from '@pdf-designer/core';

interface StackNodeProps {
  element: StackElement;
  isSelected: boolean;
  onSelect: (id: string, multi?: boolean) => void;
  renderElement: (el: PdfElement) => React.ReactNode;
}

export function StackNode({ element, isSelected, onSelect, renderElement }: StackNodeProps) {
  const shapeRef = useRef<Konva.Group>(null);
  const updateElement = useEditorStore((s) => s.updateElement);
  const previewData = useEditorStore((s) => s.previewData);
  const { snap } = useSnap();

  const handleDragEnd = useCallback(
    (e: Konva.KonvaEventObject<DragEvent>) => {
      // Prevent children drag events from bubbling and moving the parent
      if (e.target !== shapeRef.current) return;
      
      updateElement(element.id, {
        x: snap(e.target.x()),
        y: snap(e.target.y()),
      });
    },
    [element.id, updateElement, snap],
  );

  const handleClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      e.cancelBubble = true;
      onSelect(element.id, e.evt.shiftKey);
    },
    [element.id, onSelect],
  );

  // We use LayoutEngine to resolve the children locally
  // We mock a container width of 500 for now. The real engine will compute properly.
  const resolvedChildren = LayoutEngine.resolveElements(element.children || [], previewData, {
    x: 0,
    y: 0,
    width: typeof element.width === 'number' ? element.width : 500,
    height: typeof element.height === 'number' ? element.height : 500,
  });

  // Calculate bounding box for the stack based on children if auto
  let computedWidth = typeof element.width === 'number' ? element.width : 500;
  let computedHeight = typeof element.height === 'number' ? element.height : 100;
  
  if (resolvedChildren.length > 0) {
    let maxX = 0;
    let maxY = 0;
    for (const child of resolvedChildren) {
       const w = typeof child.width === 'number' ? child.width : 100;
       const h = typeof child.height === 'number' ? child.height : 20;
       maxX = Math.max(maxX, (child.x || 0) + w);
       maxY = Math.max(maxY, (child.y || 0) + h);
    }
    if (element.width === 'auto') computedWidth = maxX;
    if (element.height === 'auto') computedHeight = maxY;
  }

  return (
    <Group
      ref={shapeRef}
      id={element.id}
      x={element.x}
      y={element.y}
      draggable={!element.locked}
      onDragEnd={handleDragEnd}
      onPointerDown={handleClick}
      onTransformEnd={() => {
        const node = shapeRef.current;
        if (!node) return;
        updateElement(element.id, {
          x: snap(node.x()),
          y: snap(node.y()),
          width: Math.max(5, node.width() * node.scaleX()),
          height: Math.max(5, node.height() * node.scaleY()),
        });
        node.scaleX(1);
        node.scaleY(1);
      }}
    >
      {/* Background/Border to show the Stack bounds, visible when selected or hovering */}
      <Rect
        x={0}
        y={0}
        width={computedWidth}
        height={computedHeight}
        stroke={isSelected ? '#4f8ef7' : 'rgba(0,0,0,0.1)'}
        strokeWidth={isSelected ? 2 : 1}
        dash={[4, 4]}
      />
      {resolvedChildren.map((child) => renderElement(child))}
    </Group>
  );
}

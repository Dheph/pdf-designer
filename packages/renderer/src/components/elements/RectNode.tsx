import { useRef, useCallback } from 'react';
import { Rect } from 'react-konva';
import type Konva from 'konva';
import type { RectElement } from '@pdf-designer/core';
import { useEditorStore } from '../../store/editor-store';
import { useSnap } from '../../hooks/useSnap';

interface RectNodeProps {
  element: RectElement;
  isSelected: boolean;
  onSelect: (id: string, multi?: boolean) => void;
}

/**
 * Draggable rectangle element on the canvas.
 */
export function RectNode({ element, onSelect }: RectNodeProps) {
  const shapeRef = useRef<Konva.Rect>(null);
  const updateElement = useEditorStore((s) => s.updateElement);
  const { snap } = useSnap();

  const handleDragEnd = useCallback(
    (e: Konva.KonvaEventObject<DragEvent>) => {
      updateElement(element.id, {
        x: snap(e.target.x()),
        y: snap(e.target.y()),
      });
    },
    [element.id, updateElement, snap],
  );

  const handleClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      onSelect(element.id, e.evt.shiftKey);
    },
    [element.id, onSelect],
  );

  const handleTransformEnd = useCallback(() => {
    const node = shapeRef.current;
    if (!node) return;

    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    // Reset scale and apply to dimensions
    node.scaleX(1);
    node.scaleY(1);

    updateElement(element.id, {
      x: snap(node.x()),
      y: snap(node.y()),
      width: Math.max(5, snap(node.width() * scaleX)),
      height: Math.max(5, snap(node.height() * scaleY)),
      rotation: node.rotation(),
    });
  }, [element.id, updateElement, snap]);

  return (
    <Rect
      ref={shapeRef}
      id={element.id}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      fill={element.fillColor ?? 'transparent'}
      stroke={element.borderColor ?? '#333333'}
      strokeWidth={element.borderWidth ?? 1}
      cornerRadius={element.cornerRadius ?? 0}
      rotation={element.rotation ?? 0}
      opacity={element.opacity ?? 1}
      draggable={!element.locked}
      onDragEnd={handleDragEnd}
      onPointerDown={handleClick}
      onTransformEnd={handleTransformEnd}
    />
  );
}

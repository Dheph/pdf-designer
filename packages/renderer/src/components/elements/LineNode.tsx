import { useRef, useCallback } from 'react';
import { Line as KonvaLine } from 'react-konva';
import type Konva from 'konva';
import type { LineElement } from '@pdf-designer/core';
import { useEditorStore } from '../../store/editor-store';
import { useSnap } from '../../hooks/useSnap';

interface LineNodeProps {
  element: LineElement;
  isSelected: boolean;
  onSelect: (id: string, multi?: boolean) => void;
}

export function LineNode({ element, isSelected, onSelect }: LineNodeProps) {
  const shapeRef = useRef<Konva.Line>(null);
  const updateElement = useEditorStore((s) => s.updateElement);
  const { snap } = useSnap();

  const handleDragEnd = useCallback(
    (e: Konva.KonvaEventObject<DragEvent>) => {
      const newX = snap(e.target.x());
      const newY = snap(e.target.y());
      const dx = newX - element.x;
      const dy = newY - element.y;
      
      updateElement(element.id, {
        x: newX,
        y: newY,
        endX: element.endX + dx,
        endY: element.endY + dy,
      });
    },
    [element, updateElement, snap],
  );

  const handleClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      onSelect(element.id, e.evt.shiftKey);
    },
    [element.id, onSelect],
  );

  return (
    <KonvaLine
      ref={shapeRef}
      id={element.id}
      name="node"
      x={element.x}
      y={element.y}
      points={[0, 0, element.endX - element.x, element.endY - element.y]}
      stroke={element.strokeColor}
      strokeWidth={element.strokeWidth}
      rotation={element.rotation || 0}
      opacity={element.opacity ?? 1}
      draggable={!element.locked}
      onPointerDown={handleClick}
      onDragEnd={handleDragEnd}
      onTransformEnd={() => {
        const node = shapeRef.current;
        if (!node) return;
        updateElement(element.id, {
          x: snap(node.x()),
          y: snap(node.y()),
          rotation: node.rotation(),
        });
      }}
      shadowColor={isSelected ? '#007acc' : undefined}
      shadowBlur={isSelected ? 4 : 0}
      shadowOpacity={isSelected ? 0.8 : 0}
    />
  );
}

import { useRef, useCallback } from 'react';
import { Text } from 'react-konva';
import type Konva from 'konva';
import type { TextElement } from '@pdf-designer/core';
import { useEditorStore } from '../../store/editor-store';
import { useSnap } from '../../hooks/useSnap';

interface TextNodeProps {
  element: TextElement;
  isSelected: boolean;
  onSelect: (id: string, multi?: boolean) => void;
}

/**
 * Draggable text element on the canvas.
 */
export function TextNode({ element, onSelect }: TextNodeProps) {
  const shapeRef = useRef<Konva.Text>(null);
  const updateElement = useEditorStore((s) => s.updateElement);
  const previewData = useEditorStore((s) => s.previewData);
  const { snap } = useSnap();

  // Resolve template variables like {{customer.name}}
  const resolvedText = element.text.replace(/\{\{([^}]+)\}\}/g, (_match, path: string) => {
    const keys = path.trim().split('.');
    let value: unknown = previewData;
    for (const key of keys) {
      if (value && typeof value === 'object') {
        value = (value as Record<string, unknown>)[key];
      } else {
        return _match; // keep original if not found
      }
    }
    return typeof value === 'string' ? value : String(value ?? _match);
  });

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

  return (
    <Text
      ref={shapeRef}
      id={element.id}
      x={element.x}
      y={element.y}
      text={resolvedText}
      fontSize={element.fontSize}
      fontFamily={element.fontFamily}
      fill={element.color}
      align={element.alignment ?? 'left'}
      width={element.maxWidth}
      rotation={element.rotation ?? 0}
      opacity={element.opacity ?? 1}
      draggable={!element.locked}
      onDragEnd={handleDragEnd}
      onPointerDown={handleClick}
      onTransformEnd={() => {
        const node = shapeRef.current;
        if (!node) return;
        updateElement(element.id, {
          x: snap(node.x()),
          y: snap(node.y()),
          rotation: node.rotation(),
        });
        node.scaleX(1);
        node.scaleY(1);
      }}
    />
  );
}

import { useRef, useCallback } from 'react';
import { Image as KonvaImage } from 'react-konva';
import type Konva from 'konva';
import type { ImageElement } from '@pdf-designer/core';
import useImage from 'use-image';
import { useEditorStore } from '../../store/editor-store';
import { useSnap } from '../../hooks/useSnap';

interface ImageNodeProps {
  element: ImageElement;
  isSelected: boolean;
  onSelect: (id: string, multi?: boolean) => void;
}

export function ImageNode({ element, isSelected, onSelect }: ImageNodeProps) {
  const shapeRef = useRef<Konva.Image>(null);
  const updateElement = useEditorStore((s) => s.updateElement);
  const { snap } = useSnap();

  const defaultPlaceholder = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZWVlIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjEyIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSIgZmlsbD0iIzk5OSI+SW1hZ2U8L3RleHQ+PC9zdmc+';
  const srcToLoad = element.src || defaultPlaceholder;
  const [image] = useImage(srcToLoad, 'anonymous');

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
    <KonvaImage
      ref={shapeRef}
      id={element.id}
      name="node"
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      rotation={element.rotation || 0}
      opacity={element.opacity ?? 1}
      image={image}
      draggable={!element.locked}
      onPointerDown={handleClick}
      onDragEnd={handleDragEnd}
      onTransformEnd={() => {
        const node = shapeRef.current;
        if (!node) return;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();

        updateElement(element.id, {
          x: snap(node.x()),
          y: snap(node.y()),
          rotation: node.rotation(),
          width: Math.max(5, node.width() * scaleX),
          height: Math.max(5, node.height() * scaleY),
        });
        node.scaleX(1);
        node.scaleY(1);
      }}
      stroke={isSelected ? '#007acc' : undefined}
      strokeWidth={isSelected ? 1 : 0}
    />
  );
}

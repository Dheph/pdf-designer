import { useRef, useEffect, useCallback } from 'react';
import { Stage, Layer, Rect, Transformer } from 'react-konva';
import type Konva from 'konva';
import { useEditorStore } from '../store/editor-store';
import { TextNode } from './elements/TextNode';
import { RectNode } from './elements/RectNode';
import { Grid } from './Grid';
import { ImageNode } from './elements/ImageNode';
import { LineNode } from './elements/LineNode';
import { StackNode } from './elements/StackNode';
import { GridNode } from './elements/GridNode';
import type { PdfElement } from '@pdf-designer/core';

/**
 * Main canvas component with zoom, pan, element rendering, selection, and transformation.
 */
export function Canvas() {
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const template = useEditorStore((s) => s.template);
  const currentPageIndex = useEditorStore((s) => s.currentPageIndex);
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const zoom = useEditorStore((s) => s.zoom);
  const panX = useEditorStore((s) => s.panX);
  const panY = useEditorStore((s) => s.panY);
  const showGrid = useEditorStore((s) => s.showGrid);
  const selectElement = useEditorStore((s) => s.selectElement);
  const clearSelection = useEditorStore((s) => s.clearSelection);
  const setZoom = useEditorStore((s) => s.setZoom);
  const setPan = useEditorStore((s) => s.setPan);

  const page = template.pages[currentPageIndex];


  const CANVAS_PADDING = 60;
  const stageWidth = window.innerWidth - 480; // account for panels
  const stageHeight = window.innerHeight - 48; // account for toolbar

  // Update Transformer nodes when selection changes
  useEffect(() => {
    const transformer = transformerRef.current;
    const stage = stageRef.current;
    if (!transformer || !stage) return;

    const nodes = selectedIds
      .map((id) => stage.findOne(`#${id}`))
      .filter(Boolean) as Konva.Node[];

    transformer.nodes(nodes);
    transformer.getLayer()?.batchDraw();
  }, [selectedIds]);

  // Handle click on empty canvas to deselect
  const handleStageClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (e.target === e.target.getStage()) {
        clearSelection();
      }
    },
    [clearSelection],
  );

  // Handle zoom via mouse wheel
  const handleWheel = useCallback(
    (e: Konva.KonvaEventObject<WheelEvent>) => {
      e.evt.preventDefault();
      const scaleBy = 1.08;
      const newZoom = e.evt.deltaY < 0 ? zoom * scaleBy : zoom / scaleBy;
      setZoom(newZoom);
    },
    [zoom, setZoom],
  );

  const renderElement = (element: PdfElement) => {
    const isSelected = selectedIds.includes(element.id);

    switch (element.type) {
      case 'text':
        return (
          <TextNode
            key={element.id}
            element={element}
            isSelected={isSelected}
            onSelect={(id, multi) => selectElement(id, multi)}
          />
        );
      case 'rect':
        return (
          <RectNode
            key={element.id}
            element={element}
            isSelected={isSelected}
            onSelect={(id, multi) => selectElement(id, multi)}
          />
        );
      case 'image':
        return (
          <ImageNode
            key={element.id}
            element={element}
            isSelected={isSelected}
            onSelect={(id, multi) => selectElement(id, multi)}
          />
        );
      case 'line':
        return (
          <LineNode
            key={element.id}
            element={element}
            isSelected={isSelected}
            onSelect={(id, multi) => selectElement(id, multi)}
          />
        );
      case 'stack':
        return (
          <StackNode
            key={element.id}
            element={element}
            isSelected={isSelected}
            onSelect={(id, multi) => selectElement(id, multi)}
            renderElement={renderElement}
          />
        );
      case 'grid':
        return (
          <GridNode
            key={element.id}
            element={element}
            isSelected={isSelected}
            onSelect={(id, multi) => selectElement(id, multi)}
            renderElement={renderElement}
          />
        );
      default:
        return null;
    }
  };

  if (!page) return null;

  return (
    <Stage
      ref={stageRef}
      width={stageWidth}
      height={stageHeight}
      scaleX={zoom}
      scaleY={zoom}
      x={panX + CANVAS_PADDING}
      y={panY + CANVAS_PADDING}
      draggable
      onDragEnd={(e) => {
        if (e.target === stageRef.current) {
          setPan(e.target.x() - CANVAS_PADDING, e.target.y() - CANVAS_PADDING);
        }
      }}
      onPointerDown={handleStageClick}
      onWheel={handleWheel}
      style={{ cursor: 'default' }}
    >
      {/* Grid layer */}
      {showGrid && (
        <Layer listening={false}>
          <Grid width={page.width} height={page.height} />
        </Layer>
      )}

      {/* Page background */}
      <Layer listening={false}>
        <Rect
          x={0}
          y={0}
          width={page.width}
          height={page.height}
          fill="#ffffff"
          shadowColor="rgba(0,0,0,0.15)"
          shadowBlur={12}
          shadowOffsetX={2}
          shadowOffsetY={2}
          cornerRadius={0}
        />
      </Layer>

      {/* Elements layer */}
      <Layer>
        {page.elements.map(renderElement)}
        <Transformer
          ref={transformerRef}
          boundBoxFunc={(_oldBox, newBox) => {
            if (newBox.width < 5 || newBox.height < 5) return _oldBox;
            return newBox;
          }}
          rotateEnabled={true}
          borderStroke="#4f8ef7"
          borderStrokeWidth={1}
          anchorFill="#ffffff"
          anchorStroke="#4f8ef7"
          anchorSize={8}
          anchorCornerRadius={2}
        />
      </Layer>
    </Stage>
  );
}

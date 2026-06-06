import { useState } from 'react';
import { createTextElement, createRectElement, createImageElement, createLineElement, createStackElement } from '@pdf-designer/core';
import { useEditorStore } from '../store/editor-store';

interface ToolbarProps {
  onSave: () => void;
  onGenerate: () => void;
}

/**
 * Top toolbar with element creation, zoom, grid, and undo/redo controls.
 */
export function Toolbar({ onSave, onGenerate }: ToolbarProps) {
  const addElement = useEditorStore((s) => s.addElement);
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);
  const showGrid = useEditorStore((s) => s.showGrid);
  const snapToGrid = useEditorStore((s) => s.snapToGrid);
  const toggleGrid = useEditorStore((s) => s.toggleGrid);
  const toggleSnap = useEditorStore((s) => s.toggleSnap);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const past = useEditorStore((s) => s.past);
  const future = useEditorStore((s) => s.future);

  const handleAddText = () => {
    addElement(createTextElement({ x: 100, y: 100 }));
  };

  const handleAddRect = () => {
    addElement(createRectElement({ x: 100, y: 100 }));
  };

  const handleAddImage = () => {
    addElement(createImageElement({ x: 100, y: 100 }));
  };

  const handleAddLine = () => {
    addElement(createLineElement({ x: 100, y: 100 }));
  };

  const handleAddStack = () => {
    addElement(createStackElement({ x: 50, y: 50 }));
  };

  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    onSave();
    setTimeout(() => setIsSaving(false), 1000);
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    onGenerate();
    setTimeout(() => setIsGenerating(false), 1000);
  };

  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <span className="toolbar-label">Add</span>
        <button className="toolbar-btn" onClick={handleAddText} title="Add Text (T)">
          <span className="toolbar-icon">T</span>
          Text
        </button>
        <button className="toolbar-btn" onClick={handleAddRect} title="Add Rectangle (R)">
          <span className="toolbar-icon">▭</span>
          Rect
        </button>
        <button className="toolbar-btn" onClick={handleAddImage} title="Add Image (I)">
          <span className="toolbar-icon">🖼️</span>
          Image
        </button>
        <button className="toolbar-btn" onClick={handleAddLine} title="Add Line (L)">
          <span className="toolbar-icon">╱</span>
          Line
        </button>
        <button className="toolbar-btn" onClick={handleAddStack} title="Add Stack (S)">
          <span className="toolbar-icon">≡</span>
          Stack
        </button>
      </div>

      <div className="toolbar-separator" />

      <div className="toolbar-group">
        <span className="toolbar-label">View</span>
        <button
          className="toolbar-btn"
          onClick={() => setZoom(zoom / 1.2)}
          title="Zoom Out"
        >
          −
        </button>
        <span className="toolbar-zoom">{Math.round(zoom * 100)}%</span>
        <button
          className="toolbar-btn"
          onClick={() => setZoom(zoom * 1.2)}
          title="Zoom In"
        >
          +
        </button>
        <button
          className="toolbar-btn"
          onClick={() => setZoom(1)}
          title="Reset Zoom"
        >
          Fit
        </button>
      </div>

      <div className="toolbar-separator" />

      <div className="toolbar-group">
        <button
          className={`toolbar-btn ${showGrid ? 'active' : ''}`}
          onClick={toggleGrid}
          title="Toggle Grid"
        >
          Grid
        </button>
        <button
          className={`toolbar-btn ${snapToGrid ? 'active' : ''}`}
          onClick={toggleSnap}
          title="Toggle Snap"
        >
          Snap
        </button>
      </div>

      <div className="toolbar-separator" />

      <div className="toolbar-group">
        <button
          className="toolbar-btn"
          onClick={undo}
          disabled={past.length === 0}
          title="Undo (Ctrl+Z)"
        >
          ↶
        </button>
        <button
          className="toolbar-btn"
          onClick={redo}
          disabled={future.length === 0}
          title="Redo (Ctrl+Y)"
        >
          ↷
        </button>
      </div>

      <div style={{ flex: 1 }} />

      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={handleSave} disabled={isSaving} title="Save Template">
          {isSaving ? '⏳ Saving...' : '💾 Save'}
        </button>
        <button className="toolbar-btn primary" onClick={handleGenerate} disabled={isGenerating} title="Generate PDF Code">
          {isGenerating ? '⏳ Generating...' : '⚙️ Generate'}
        </button>
      </div>
    </div>
  );
}

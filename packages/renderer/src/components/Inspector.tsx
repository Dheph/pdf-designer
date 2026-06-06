import type { PdfElement, TextElement, RectElement } from '@pdf-designer/core';
import { useEditorStore } from '../store/editor-store';

/**
 * Inspector panel for editing properties of the selected element.
 */
export function Inspector() {
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const template = useEditorStore((s) => s.template);
  const currentPageIndex = useEditorStore((s) => s.currentPageIndex);
  const updateElement = useEditorStore((s) => s.updateElement);

  const page = template.pages[currentPageIndex];
  if (!page || selectedIds.length === 0) {
    return (
      <div className="inspector">
        <div className="inspector-header">Inspector</div>
        <div className="inspector-empty">Select an element to edit its properties</div>
      </div>
    );
  }

  // Show inspector for first selected element
  const element = page.elements.find((el) => el.id === selectedIds[0]);
  if (!element) return null;

  const update = (updates: Partial<PdfElement>) => {
    updateElement(element.id, updates);
  };

  return (
    <div className="inspector">
      <div className="inspector-header">
        Inspector — {element.type.charAt(0).toUpperCase() + element.type.slice(1)}
      </div>

      {/* Position */}
      <div className="inspector-section">
        <div className="inspector-section-title">Position</div>
        <div className="inspector-row">
          <label>X</label>
          <input
            type="number"
            value={Math.round(element.x)}
            onChange={(e) => update({ x: Number(e.target.value) })}
          />
        </div>
        <div className="inspector-row">
          <label>Y</label>
          <input
            type="number"
            value={Math.round(element.y)}
            onChange={(e) => update({ y: Number(e.target.value) })}
          />
        </div>
        <div className="inspector-row">
          <label>Rotation</label>
          <input
            type="number"
            value={element.rotation ?? 0}
            onChange={(e) => update({ rotation: Number(e.target.value) })}
            min={0}
            max={360}
          />
        </div>
        <div className="inspector-row">
          <label>Opacity</label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={element.opacity ?? 1}
            onChange={(e) => update({ opacity: Number(e.target.value) })}
          />
          <span className="inspector-value">{Math.round((element.opacity ?? 1) * 100)}%</span>
        </div>
      </div>

      {/* Type-specific properties */}
      {element.type === 'text' && <TextInspector element={element} onUpdate={update} />}
      {element.type === 'rect' && <RectInspector element={element} onUpdate={update} />}
    </div>
  );
}

function TextInspector({
  element,
  onUpdate,
}: {
  element: TextElement;
  onUpdate: (u: Partial<TextElement>) => void;
}) {
  return (
    <>
      <div className="inspector-section">
        <div className="inspector-section-title">Text</div>
        <div className="inspector-row">
          <label>Content</label>
          <textarea
            value={element.text}
            onChange={(e) => onUpdate({ text: e.target.value })}
            rows={3}
          />
        </div>
        <div className="inspector-row">
          <label>Font Size</label>
          <input
            type="number"
            value={element.fontSize}
            onChange={(e) => onUpdate({ fontSize: Number(e.target.value) })}
            min={1}
            max={200}
          />
        </div>
        <div className="inspector-row">
          <label>Font</label>
          <select
            value={element.fontFamily}
            onChange={(e) => onUpdate({ fontFamily: e.target.value })}
          >
            <option value="Helvetica">Helvetica</option>
            <option value="Times-Roman">Times Roman</option>
            <option value="Courier">Courier</option>
          </select>
        </div>
        <div className="inspector-row">
          <label>Color</label>
          <input
            type="color"
            value={element.color}
            onChange={(e) => onUpdate({ color: e.target.value })}
          />
        </div>
        <div className="inspector-row">
          <label>Align</label>
          <div className="inspector-button-group">
            {(['left', 'center', 'right'] as const).map((align) => (
              <button
                key={align}
                className={element.alignment === align ? 'active' : ''}
                onClick={() => onUpdate({ alignment: align })}
              >
                {align === 'left' ? '◧' : align === 'center' ? '◫' : '◨'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function RectInspector({
  element,
  onUpdate,
}: {
  element: RectElement;
  onUpdate: (u: Partial<RectElement>) => void;
}) {
  return (
    <>
      <div className="inspector-section">
        <div className="inspector-section-title">Dimensions</div>
        <div className="inspector-row">
          <label>Width</label>
          <input
            type="number"
            value={Math.round(element.width)}
            onChange={(e) => onUpdate({ width: Number(e.target.value) })}
            min={1}
          />
        </div>
        <div className="inspector-row">
          <label>Height</label>
          <input
            type="number"
            value={Math.round(element.height)}
            onChange={(e) => onUpdate({ height: Number(e.target.value) })}
            min={1}
          />
        </div>
        <div className="inspector-row">
          <label>Corner Radius</label>
          <input
            type="number"
            value={element.cornerRadius ?? 0}
            onChange={(e) => onUpdate({ cornerRadius: Number(e.target.value) })}
            min={0}
          />
        </div>
      </div>

      <div className="inspector-section">
        <div className="inspector-section-title">Style</div>
        <div className="inspector-row">
          <label>Fill</label>
          <input
            type="color"
            value={element.fillColor ?? '#e0e0e0'}
            onChange={(e) => onUpdate({ fillColor: e.target.value })}
          />
        </div>
        <div className="inspector-row">
          <label>Border</label>
          <input
            type="color"
            value={element.borderColor ?? '#333333'}
            onChange={(e) => onUpdate({ borderColor: e.target.value })}
          />
        </div>
        <div className="inspector-row">
          <label>Border Width</label>
          <input
            type="number"
            value={element.borderWidth ?? 1}
            onChange={(e) => onUpdate({ borderWidth: Number(e.target.value) })}
            min={0}
            max={20}
          />
        </div>
      </div>
    </>
  );
}

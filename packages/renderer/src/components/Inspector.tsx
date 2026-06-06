import type { PdfElement, TextElement, RectElement, ImageElement, LineElement, StackElement, GridElement } from '@pdf-designer/core';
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

      {/* Data Binding Properties (Common to all elements) */}
      <div className="inspector-section">
        <div className="inspector-section-title">Data Binding</div>
        <div className="inspector-row">
          <label title="Expression to determine if element is visible (e.g. data.showLogo)">Visible If</label>
          <input
            type="text"
            placeholder="data.showLogo"
            value={element.visibleIf || ''}
            onChange={(e) => update({ visibleIf: e.target.value || undefined })}
          />
        </div>
        <div className="inspector-row">
          <label title="Repeat element for each item in array (e.g. item in data.items)">Repeat For</label>
          <input
            type="text"
            placeholder="item in data.items"
            value={element.repeatFor || ''}
            onChange={(e) => update({ repeatFor: e.target.value || undefined })}
          />
        </div>
      </div>

      {/* Type-specific properties */}
      {element.type === 'text' && <TextInspector element={element} onUpdate={update} />}
      {element.type === 'rect' && <RectInspector element={element} onUpdate={update} />}
      {element.type === 'image' && <ImageInspector element={element} onUpdate={update} />}
      {element.type === 'line' && <LineInspector element={element} onUpdate={update} />}
      {element.type === 'stack' && <StackInspector element={element} onUpdate={update} />}
      {element.type === 'grid' && <GridInspector element={element} onUpdate={update} />}
    </div>
  );
}

function StackInspector({
  element,
  onUpdate,
}: {
  element: StackElement;
  onUpdate: (u: Partial<StackElement>) => void;
}) {
  return (
    <>
      <div className="inspector-section">
        <div className="inspector-section-title">Layout</div>
        <div className="inspector-row">
          <label>Direction</label>
          <select
            value={element.direction || 'column'}
            onChange={(e) => onUpdate({ direction: e.target.value as 'row' | 'column' })}
          >
            <option value="column">Vertical (Column)</option>
            <option value="row">Horizontal (Row)</option>
          </select>
        </div>
        <div className="inspector-row">
          <label>Gap</label>
          <input
            type="number"
            value={element.gap ?? 0}
            onChange={(e) => onUpdate({ gap: Number(e.target.value) })}
            min={0}
          />
        </div>
        <div className="inspector-row">
          <label>Width</label>
          <select
            value={element.width === '100%' || element.width === 'auto' ? element.width : 'custom'}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate({ width: val === 'custom' ? 100 : (val as '100%' | 'auto') });
            }}
          >
            <option value="auto">Auto</option>
            <option value="100%">100%</option>
            <option value="custom">Custom (px)</option>
          </select>
        </div>
        {typeof element.width === 'number' && (
          <div className="inspector-row">
            <label>Width (px)</label>
            <input
              type="number"
              value={element.width}
              onChange={(e) => onUpdate({ width: Number(e.target.value) })}
              min={1}
            />
          </div>
        )}
      </div>
    </>
  );
}

function GridInspector({
  element,
  onUpdate,
}: {
  element: GridElement;
  onUpdate: (u: Partial<GridElement>) => void;
}) {
  return (
    <>
      <div className="inspector-section">
        <div className="inspector-section-title">Layout</div>
        <div className="inspector-row">
          <label>Columns</label>
          <input
            type="number"
            value={element.columns ?? 1}
            onChange={(e) => onUpdate({ columns: Number(e.target.value) })}
            min={1}
            max={12}
          />
        </div>
        <div className="inspector-row">
          <label>Gap</label>
          <input
            type="number"
            value={element.gap ?? 0}
            onChange={(e) => onUpdate({ gap: Number(e.target.value) })}
            min={0}
          />
        </div>
        <div className="inspector-row">
          <label>Width</label>
          <select
            value={element.width === '100%' || element.width === 'auto' ? element.width : 'custom'}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate({ width: val === 'custom' ? 100 : (val as '100%' | 'auto') });
            }}
          >
            <option value="auto">Auto</option>
            <option value="100%">100%</option>
            <option value="custom">Custom (px)</option>
          </select>
        </div>
        {typeof element.width === 'number' && (
          <div className="inspector-row">
            <label>Width (px)</label>
            <input
              type="number"
              value={element.width}
              onChange={(e) => onUpdate({ width: Number(e.target.value) })}
              min={1}
            />
          </div>
        )}
      </div>
    </>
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

function ImageInspector({
  element,
  onUpdate,
}: {
  element: ImageElement;
  onUpdate: (u: Partial<ImageElement>) => void;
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
      </div>
      <div className="inspector-section">
        <div className="inspector-section-title">Image Source</div>
        <div className="inspector-row">
          <label>URL / Path</label>
          <input
            type="text"
            value={element.src || ''}
            onChange={(e) => onUpdate({ src: e.target.value })}
            placeholder="https://..."
          />
        </div>
      </div>
    </>
  );
}

function LineInspector({
  element,
  onUpdate,
}: {
  element: LineElement;
  onUpdate: (u: Partial<LineElement>) => void;
}) {
  return (
    <>
      <div className="inspector-section">
        <div className="inspector-section-title">Coordinates</div>
        <div className="inspector-row">
          <label>End X</label>
          <input
            type="number"
            value={Math.round(element.endX)}
            onChange={(e) => onUpdate({ endX: Number(e.target.value) })}
          />
        </div>
        <div className="inspector-row">
          <label>End Y</label>
          <input
            type="number"
            value={Math.round(element.endY)}
            onChange={(e) => onUpdate({ endY: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="inspector-section">
        <div className="inspector-section-title">Style</div>
        <div className="inspector-row">
          <label>Stroke</label>
          <input
            type="color"
            value={element.strokeColor ?? '#000000'}
            onChange={(e) => onUpdate({ strokeColor: e.target.value })}
          />
        </div>
        <div className="inspector-row">
          <label>Width</label>
          <input
            type="number"
            value={element.strokeWidth ?? 1}
            onChange={(e) => onUpdate({ strokeWidth: Number(e.target.value) })}
            min={1}
            max={50}
          />
        </div>
      </div>
    </>
  );
}

import { useEditorStore } from '../store/editor-store';

/**
 * Element tree / layers panel showing all elements on the current page.
 */
export function ElementTree() {
  const template = useEditorStore((s) => s.template);
  const currentPageIndex = useEditorStore((s) => s.currentPageIndex);
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const selectElement = useEditorStore((s) => s.selectElement);
  const deleteElement = useEditorStore((s) => s.deleteElement);
  const updateElement = useEditorStore((s) => s.updateElement);

  const page = template.pages[currentPageIndex];
  if (!page) return null;

  const getElementLabel = (el: typeof page.elements[number]) => {
    if (el.name) return el.name;
    switch (el.type) {
      case 'text':
        return el.text.length > 20 ? el.text.slice(0, 20) + '…' : el.text;
      case 'rect':
        return `Rectangle ${Math.round(el.width)}×${Math.round(el.height)}`;
      case 'line':
        return 'Line';
      case 'image':
        return el.src ? el.src.split('/').pop() ?? 'Image' : 'Image';
      default:
        return 'Element';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'text':
        return 'T';
      case 'rect':
        return '▭';
      case 'line':
        return '⁄';
      case 'image':
        return '🖼';
      default:
        return '●';
    }
  };

  return (
    <div className="element-tree">
      <div className="element-tree-header">
        Elements
        <span className="element-tree-count">{page.elements.length}</span>
      </div>

      <div className="element-tree-list">
        {page.elements.length === 0 ? (
          <div className="element-tree-empty">No elements yet. Use the toolbar to add elements.</div>
        ) : (
          [...page.elements].reverse().map((el) => {
            const isSelected = selectedIds.includes(el.id);
            return (
              <div
                key={el.id}
                className={`element-tree-item ${isSelected ? 'selected' : ''}`}
                onClick={(e) => selectElement(el.id, e.shiftKey)}
              >
                <span className="element-tree-icon">{getTypeIcon(el.type)}</span>
                <span className="element-tree-label">{getElementLabel(el)}</span>
                <div className="element-tree-actions">
                  <button
                    className="element-tree-action"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateElement(el.id, { locked: !el.locked });
                    }}
                    title={el.locked ? 'Unlock' : 'Lock'}
                  >
                    {el.locked ? '🔒' : '🔓'}
                  </button>
                  <button
                    className="element-tree-action"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteElement(el.id);
                    }}
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

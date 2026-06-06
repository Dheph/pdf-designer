import { useEditorStore } from '../store/editor-store';
import { useState, useEffect } from 'react';

/**
 * Data panel for editing preview JSON data.
 */
export function DataPanel() {
  const previewData = useEditorStore((s) => s.previewData);
  const setPreviewData = useEditorStore((s) => s.setPreviewData);
  const [jsonText, setJsonText] = useState(() => JSON.stringify(previewData, null, 2));
  const [error, setError] = useState<string | null>(null);

  // Sync external changes
  useEffect(() => {
    try {
      if (JSON.stringify(previewData) !== JSON.stringify(JSON.parse(jsonText))) {
        setJsonText(JSON.stringify(previewData, null, 2));
      }
    } catch {
      // Ignore parse error during typing
    }
  }, [previewData, jsonText]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setJsonText(text);
    try {
      const parsed = JSON.parse(text);
      setPreviewData(parsed);
      setError(null);
    } catch (err) {
      setError('Invalid JSON');
    }
  };

  return (
    <div className="data-panel">
      <div className="data-panel-header">Test Data (JSON)</div>
      <textarea
        className={`data-panel-textarea ${error ? 'error' : ''}`}
        value={jsonText}
        onChange={handleChange}
        spellCheck={false}
      />
      {error && <div className="data-panel-error">{error}</div>}
    </div>
  );
}

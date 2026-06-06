import { useEffect, useCallback, useRef } from 'react';
import type { HostMessage, WebviewMessage, PdfTemplate } from '@pdf-designer/core';
import { useEditorStore } from '../store/editor-store';

let vscodeApi: any = null;

/**
 * Acquire the VSCode API. In standalone mode, returns a mock.
 */
function getVsCodeApi(): {
  postMessage: (message: WebviewMessage) => void;
  getState: () => unknown;
  setState: (state: unknown) => void;
} {
  if (vscodeApi) {
    return vscodeApi;
  }

  try {
    // @ts-expect-error — acquireVsCodeApi is injected by VSCode
    vscodeApi = acquireVsCodeApi();
    return vscodeApi;
  } catch {
    // Standalone mode — mock API
    vscodeApi = {
      postMessage: (msg: WebviewMessage) => {
        console.warn('[Mock VSCode API] postMessage:', msg.type);
      },
      getState: () => null,
      setState: () => {},
    };
    return vscodeApi;
  }
}

/**
 * Hook for communication between the webview and VSCode extension host.
 * Sends template changes (debounced) and receives commands.
 */
export function useVsCodeMessaging() {
  const vscodeRef = useRef(getVsCodeApi());
  const setTemplate = useEditorStore((s) => s.setTemplate);
  const setPreviewData = useEditorStore((s) => s.setPreviewData);
  const template = useEditorStore((s) => s.template);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Listen for messages from the extension host
  useEffect(() => {
    const handleMessage = (event: MessageEvent<HostMessage>) => {
      const message = event.data;
      switch (message.type) {
        case 'loadTemplate':
          setTemplate(message.payload);
          if (message.previewData) {
            setPreviewData(message.previewData);
          }
          break;
        case 'themeChanged':
          document.documentElement.setAttribute('data-theme', message.payload);
          break;
      }
    };

    window.addEventListener('message', handleMessage);

    // Notify extension that webview is ready
    vscodeRef.current.postMessage({ type: 'ready' });

    return () => window.removeEventListener('message', handleMessage);
  }, [setTemplate, setPreviewData]);

  // Send template changes to extension host (debounced)
  const sendTemplateUpdate = useCallback(
    (updatedTemplate: PdfTemplate) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        vscodeRef.current.postMessage({
          type: 'templateChanged',
          payload: updatedTemplate,
          previewData: useEditorStore.getState().previewData,
        });
      }, 1000);
    },
    [],
  );

  // Watch for template changes and send updates
  useEffect(() => {
    sendTemplateUpdate(template);
  }, [template, sendTemplateUpdate]);

  const previewData = useEditorStore((s) => s.previewData);

  return {
    requestSave: () => vscodeRef.current.postMessage({ type: 'requestSave', payload: template, previewData }),
    requestGenerate: () => vscodeRef.current.postMessage({ type: 'requestGenerate', payload: template, previewData }),
  };
}

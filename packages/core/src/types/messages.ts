import type { PdfTemplate } from './template';

/**
 * Messages sent from the VSCode extension host to the webview.
 */
export type HostMessage =
  | {
      type: 'loadTemplate';
      payload: PdfTemplate;
      previewData?: Record<string, unknown>;
    }
  | {
      type: 'themeChanged';
      payload: 'light' | 'dark';
    };

/**
 * Messages sent from the webview to the VSCode extension host.
 */
export type WebviewMessage =
  | {
      type: 'templateChanged';
      payload: PdfTemplate;
      previewData?: Record<string, unknown>;
    }
  | {
      type: 'requestSave';
      payload: PdfTemplate;
      previewData?: Record<string, unknown>;
    }
  | {
      type: 'requestGenerate';
      payload: PdfTemplate;
      previewData?: Record<string, unknown>;
    }
  | {
      type: 'ready';
    };

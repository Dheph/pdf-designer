import * as vscode from 'vscode';
import type { WebviewMessage, PdfTemplate } from '@pdf-designer/core';
import { deserializeTemplate, serializeTemplate, generatePdfLibCode, generatePdfLibInnerCode } from '@pdf-designer/adapter-pdf-lib';
import { getWebviewContent } from './html';

/**
 * Manages the PDF Designer webview panel.
 */
export class PdfDesignerPanel {
  public static currentPanel: PdfDesignerPanel | undefined;
  private static readonly viewType = 'pdfDesigner';

  private readonly _panel: vscode.WebviewPanel;
  private readonly _context: vscode.ExtensionContext;
  private _templateUri: vscode.Uri;
  private _originalUri: vscode.Uri | undefined;
  private _disposables: vscode.Disposable[] = [];
  private _saveTimeout: ReturnType<typeof setTimeout> | undefined;

  private constructor(
    panel: vscode.WebviewPanel,
    context: vscode.ExtensionContext,
    templateUri: vscode.Uri,
    originalUri?: vscode.Uri,
  ) {
    this._panel = panel;
    this._context = context;
    this._templateUri = templateUri;
    this._originalUri = originalUri;

    // Set initial HTML
    this._panel.webview.html = getWebviewContent(
      this._panel.webview,
      context.extensionUri,
      context.extensionMode === vscode.ExtensionMode.Development
    );

    // Handle messages from the webview
    this._panel.webview.onDidReceiveMessage(
      (message: WebviewMessage) => this._handleMessage(message),
      null,
      this._disposables,
    );

    // Handle panel disposal
    this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

    // Load the template
    this._loadTemplate();
  }

  /**
   * Create or reveal the PDF Designer panel.
   */
  public static createOrShow(context: vscode.ExtensionContext, templateUri: vscode.Uri, originalUri?: vscode.Uri) {
    const column = vscode.window.activeTextEditor
      ? vscode.ViewColumn.Beside
      : vscode.ViewColumn.One;

    // If panel already exists, reveal it
    if (PdfDesignerPanel.currentPanel) {
      PdfDesignerPanel.currentPanel._templateUri = templateUri;
      if (originalUri) {
        PdfDesignerPanel.currentPanel._originalUri = originalUri;
      }
      PdfDesignerPanel.currentPanel._panel.reveal(column);
      PdfDesignerPanel.currentPanel._loadTemplate();
      return;
    }

    // Create new panel
    const panel = vscode.window.createWebviewPanel(
      PdfDesignerPanel.viewType,
      'PDF Designer',
      column,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [
          vscode.Uri.joinPath(context.extensionUri, 'dist'),
          vscode.Uri.joinPath(context.extensionUri, 'media'),
        ],
      },
    );

    PdfDesignerPanel.currentPanel = new PdfDesignerPanel(panel, context, templateUri, originalUri);
  }

  private async _loadTemplate() {
    try {
      const content = await vscode.workspace.fs.readFile(this._templateUri);
      const template = deserializeTemplate(Buffer.from(content).toString('utf8'));

      // Try to load preview data
      const previewUri = vscode.Uri.file(
        this._templateUri.fsPath.replace('.template.ts', '.preview.json'),
      );
      let previewData = {};
      try {
        const previewContent = await vscode.workspace.fs.readFile(previewUri);
        previewData = JSON.parse(Buffer.from(previewContent).toString('utf8'));
      } catch {
        // Preview file may not exist
      }

      this._panel.webview.postMessage({
        type: 'loadTemplate',
        payload: template,
        previewData,
      });
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to load template: ${error}`);
    }
  }

  private async _handleMessage(message: WebviewMessage) {
    switch (message.type) {
      case 'ready':
        this._loadTemplate();
        break;

      case 'templateChanged':
        this._debouncedSave(message.payload, message.previewData);
        break;

      case 'requestSave':
        await this._saveTemplate(
          extractTemplateFromMessage(message) ?? ({} as PdfTemplate),
          message.previewData
        );
        break;

      case 'requestGenerate':
        await this._generateCode(
          extractTemplateFromMessage(message) ?? ({} as PdfTemplate),
        );
        break;
    }
  }

  private _debouncedSave(template: PdfTemplate, previewData?: Record<string, unknown>) {
    if (this._saveTimeout) {
      clearTimeout(this._saveTimeout);
    }
    this._saveTimeout = setTimeout(() => {
      this._saveTemplate(template, previewData);
    }, 1000);
  }

  private async _saveTemplate(template: PdfTemplate, previewData?: Record<string, unknown>) {
    try {
      // Save template file
      const templateContent = serializeTemplate(template);
      await vscode.workspace.fs.writeFile(
        this._templateUri,
        Buffer.from(templateContent),
      );

      // Save preview data file if provided
      if (previewData) {
        const previewUri = vscode.Uri.file(
          this._templateUri.fsPath.replace('.template.ts', '.preview.json'),
        );
        await vscode.workspace.fs.writeFile(
          previewUri,
          Buffer.from(JSON.stringify(previewData, null, 2)),
        );
      }
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to save template: ${error}`);
    }
  }

  private async _generateCode(template: PdfTemplate) {
    try {
      // Generate clean extra base file
      const codeUri = vscode.Uri.file(
        this._templateUri.fsPath.replace('.template.ts', '.generated.ts'),
      );
      const code = generatePdfLibCode(template);
      await vscode.workspace.fs.writeFile(codeUri, Buffer.from(code));

      // Attempt to patch original file if we know it
      if (this._originalUri) {
        try {
          const contentBytes = await vscode.workspace.fs.readFile(this._originalUri);
          const originalCode = Buffer.from(contentBytes).toString('utf8');
          
          const markerStart = '// --- PDF DESIGNER BEGIN ---';
          const markerEnd = '// --- PDF DESIGNER END ---';
          
          const startIndex = originalCode.indexOf(markerStart);
          const endIndex = originalCode.indexOf(markerEnd);

          if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
            // Replace the contents between markers
            const innerCode = generatePdfLibInnerCode(template);
            const newCode = originalCode.substring(0, startIndex + markerStart.length) + 
                            '\n' + innerCode + 
                            '  ' + originalCode.substring(endIndex);
                            
            await vscode.workspace.fs.writeFile(this._originalUri, Buffer.from(newCode));
            vscode.window.showInformationMessage('Original file updated and generated code saved!');
          } else {
            vscode.window.showWarningMessage('PDF Code generated to .generated.ts, but could not update original file. Add // --- PDF DESIGNER BEGIN --- and // --- PDF DESIGNER END --- to your original file to enable automatic updates.');
          }
        } catch (e) {
          vscode.window.showWarningMessage('PDF Code generated to .generated.ts, but failed to read original file.');
        }
      } else {
        vscode.window.showInformationMessage('PDF Code generated successfully to .generated.ts!');
      }
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to generate code: ${error}`);
    }
  }

  public dispose() {
    PdfDesignerPanel.currentPanel = undefined;

    if (this._saveTimeout) {
      clearTimeout(this._saveTimeout);
    }

    this._panel.dispose();

    while (this._disposables.length) {
      const d = this._disposables.pop();
      if (d) d.dispose();
    }
  }
}

// Helper to avoid unused variable (template comes from message)
function extractTemplateFromMessage(message: WebviewMessage): PdfTemplate | undefined {
  if (
    message.type === 'templateChanged' ||
    message.type === 'requestSave' ||
    message.type === 'requestGenerate'
  ) {
    return message.payload;
  }
  return undefined;
}

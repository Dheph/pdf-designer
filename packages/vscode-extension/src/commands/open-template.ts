import * as vscode from 'vscode';
import { PdfDesignerPanel } from '../webview/panel';

/**
 * Command: PDF Designer: Open Template
 * Opens an existing .template.ts file in the designer.
 */
export async function openTemplate(context: vscode.ExtensionContext) {
  // Check if a .template.ts file is already active
  const activeEditor = vscode.window.activeTextEditor;
  if (activeEditor?.document.fileName.endsWith('.template.ts')) {
    PdfDesignerPanel.createOrShow(context, activeEditor.document.uri);
    return;
  }

  // Otherwise, let the user pick a file
  const files = await vscode.workspace.findFiles('**/*.template.ts', '**/node_modules/**');

  if (files.length === 0) {
    vscode.window.showInformationMessage(
      'No .template.ts files found. Run "PDF Designer: Create Template" first.',
    );
    return;
  }

  const items = files.map((f) => ({
    label: vscode.workspace.asRelativePath(f),
    uri: f,
  }));

  const selected = await vscode.window.showQuickPick(items, {
    placeHolder: 'Select a template to open',
  });

  if (selected) {
    PdfDesignerPanel.createOrShow(context, selected.uri);
  }
}

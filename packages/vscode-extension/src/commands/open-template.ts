import * as vscode from 'vscode';
import { PdfDesignerPanel } from '../webview/panel';
import { parsePdfLibCode, serializeTemplate } from '@pdf-designer/adapter-pdf-lib';

/**
 * Command: PDF Designer: Open Template
 * Opens an existing .template.ts file, or parses any .ts file containing pdf-lib code
 * and converts it into a new .template.ts file.
 */
export async function openTemplate(context: vscode.ExtensionContext) {
  // Check if a .template.ts file is already active
  const activeEditor = vscode.window.activeTextEditor;
  if (activeEditor?.document.fileName.endsWith('.template.ts')) {
    PdfDesignerPanel.createOrShow(context, activeEditor.document.uri);
    return;
  }

  // Let the user pick a file from their system
  const fileUris = await vscode.window.showOpenDialog({
    canSelectMany: false,
    openLabel: 'Open for PDF Designer',
    filters: {
      'TypeScript Files': ['ts'],
    },
  });

  if (!fileUris || fileUris.length === 0) {
    return;
  }

  const selectedUri = fileUris[0];
  const fsPath = selectedUri.fsPath;

  // If it's already a template file, just open it
  if (fsPath.endsWith('.template.ts')) {
    PdfDesignerPanel.createOrShow(context, selectedUri);
    return;
  }

  // Otherwise, attempt to parse the pdf-lib code
  try {
    const content = await vscode.workspace.fs.readFile(selectedUri);
    const text = Buffer.from(content).toString('utf8');

    // Parse the pdf-lib code
    const template = parsePdfLibCode(text);

    // If parsing failed to find pages, warn the user
    if (template.pages.length === 0) {
      vscode.window.showWarningMessage('No pdf-lib pages found in this file. Opening as empty template.');
    }

    // Determine the base path (e.g. /path/to/invoice.ts -> /path/to/invoice)
    const basePath = fsPath.substring(0, fsPath.lastIndexOf('.ts'));
    
    // Create the new base files
    const templateUri = vscode.Uri.file(`${basePath}.template.ts`);
    const previewUri = vscode.Uri.file(`${basePath}.preview.json`);

    // Serialize and write .template.ts
    const templateCode = serializeTemplate(template);
    await vscode.workspace.fs.writeFile(templateUri, Buffer.from(templateCode));

    // Create a default .preview.json if it doesn't exist
    try {
      await vscode.workspace.fs.stat(previewUri);
    } catch {
      const previewContent = JSON.stringify(
        {
          _comment: 'Preview data for PDF Designer. Add your template variables here.',
          example: {
            name: 'John Doe',
            date: new Date().toISOString().split('T')[0],
          },
        },
        null,
        2,
      );
      await vscode.workspace.fs.writeFile(previewUri, Buffer.from(previewContent));
    }

    vscode.window.showInformationMessage(`Successfully imported ${vscode.workspace.asRelativePath(selectedUri)} into PDF Designer.`);

    // Open the visualizer with the new template and pass originalUri
    PdfDesignerPanel.createOrShow(context, templateUri, selectedUri);
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to parse pdf-lib code: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

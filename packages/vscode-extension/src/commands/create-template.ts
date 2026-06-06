import * as vscode from 'vscode';
import { createEmptyTemplate } from '@pdf-designer/core';
import { serializeTemplate } from '@pdf-designer/adapter-pdf-lib';
import { PdfDesignerPanel } from '../webview/panel';

/**
 * Command: PDF Designer: Create Template
 * Creates a new .template.ts and .preview.json file, then opens the designer.
 */
export async function createTemplate(context: vscode.ExtensionContext) {
  const name = await vscode.window.showInputBox({
    prompt: 'Template name',
    placeHolder: 'invoice',
    validateInput: (value) => {
      if (!value) return 'Name is required';
      if (!/^[a-zA-Z][a-zA-Z0-9-_]*$/.test(value)) {
        return 'Name must start with a letter and contain only alphanumeric, hyphens, or underscores';
      }
      return null;
    },
  });

  if (!name) return;

  const workspaceFolders = vscode.workspace.workspaceFolders;
  if (!workspaceFolders) {
    vscode.window.showErrorMessage('No workspace folder open');
    return;
  }

  const rootUri = workspaceFolders[0].uri;
  const templateUri = vscode.Uri.joinPath(rootUri, `${name}.template.ts`);
  const previewUri = vscode.Uri.joinPath(rootUri, `${name}.preview.json`);

  // Create empty template
  const template = createEmptyTemplate();
  template.metadata = {
    ...template.metadata,
    name,
  };

  const templateContent = serializeTemplate(template);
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

  await vscode.workspace.fs.writeFile(templateUri, Buffer.from(templateContent));
  await vscode.workspace.fs.writeFile(previewUri, Buffer.from(previewContent));

  vscode.window.showInformationMessage(`Created ${name}.template.ts`);

  // Open the designer
  PdfDesignerPanel.createOrShow(context, templateUri);
}

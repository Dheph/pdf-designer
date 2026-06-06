import * as vscode from 'vscode';
import { createTemplate } from './commands/create-template';
import { openTemplate } from './commands/open-template';

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.commands.registerCommand('pdf-designer.createTemplate', () =>
      createTemplate(context),
    ),
    vscode.commands.registerCommand('pdf-designer.openTemplate', () =>
      openTemplate(context),
    ),
  );
}

export function deactivate() {
  // Cleanup if needed
}

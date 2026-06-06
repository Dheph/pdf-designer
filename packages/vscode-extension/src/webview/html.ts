import * as vscode from 'vscode';

/**
 * Generate the HTML content for the webview.
 *
 * NOTE: In production, this would load the bundled renderer app.
 * For now, it provides a placeholder that shows the extension is working.
 * The renderer build output needs to be copied to the extension's dist/ folder
 * during the build step.
 */
export function getWebviewContent(
  webview: vscode.Webview,
  extensionUri: vscode.Uri,
  isDev: boolean = false
): string {
  const nonce = getNonce();

  if (isDev) {
    // In development, point to the Vite dev server
    // Note: If port 5173 is in use, you might need to adjust this, 
    // or configure Vite to use a strict port.
    const devServerUrl = 'http://localhost:5173';
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy"
    content="default-src 'none';
    style-src ${webview.cspSource} 'unsafe-inline' ${devServerUrl};
    script-src 'nonce-${nonce}' 'unsafe-eval' ${devServerUrl};
    connect-src ${devServerUrl} ws://localhost:5173;
    img-src ${webview.cspSource} data:;
    font-src ${webview.cspSource};">
</head>
<body>
  <div id="root"></div>
  <script type="module" nonce="${nonce}">
    import RefreshRuntime from "${devServerUrl}/@react-refresh"
    RefreshRuntime.injectIntoGlobalHook(window)
    window.$RefreshReg$ = () => {}
    window.$RefreshSig$ = () => (type) => type
    window.__vite_plugin_react_preamble_installed__ = true
  </script>
  <script type="module" nonce="${nonce}" src="${devServerUrl}/@vite/client"></script>
  <script type="module" nonce="${nonce}" src="${devServerUrl}/src/main.tsx"></script>
</body>
</html>`;
  }

  // In production, load the bundled renderer
  const scriptUri = webview.asWebviewUri(
    vscode.Uri.joinPath(extensionUri, 'dist', 'webview', 'index.js'),
  );
  const styleUri = webview.asWebviewUri(
    vscode.Uri.joinPath(extensionUri, 'dist', 'webview', 'index.css'),
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy"
    content="default-src 'none';
    style-src ${webview.cspSource} 'unsafe-inline';
    script-src 'nonce-${nonce}';
    img-src ${webview.cspSource} data:;
    font-src ${webview.cspSource};">
  <link rel="stylesheet" href="${styleUri}">
  <title>PDF Designer</title>
</head>
<body>
  <div id="root"></div>
  <script nonce="${nonce}" type="module" src="${scriptUri}"></script>
</body>
</html>`;
}

function getNonce(): string {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}

import { defineConfig } from 'tsup';

export default defineConfig((options) => ({
  entry: ['src/extension.ts'],
  format: ['cjs'],
  sourcemap: true,
  external: ['vscode'],
  noExternal: ['@pdf-designer/core', '@pdf-designer/adapter-pdf-lib'],
}));

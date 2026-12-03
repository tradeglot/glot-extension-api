// Glot Extension API 1.0 (draft): types for extension authors. Browser-safe; the manifest
// checker lives in "@tradeglot/extension-api/manifest" (Node).
export * from "./context";

import type { ExtensionContext } from "./context";

export const API_VERSION = "1.0";

export interface Extension {
  activate(ctx: ExtensionContext): void | Promise<void>;
  deactivate?(): void | Promise<void>;
}

/** Gives an extension module the right shape: `export default defineExtension({ activate })`. */
export function defineExtension(extension: Extension): Extension {
  return extension;
}

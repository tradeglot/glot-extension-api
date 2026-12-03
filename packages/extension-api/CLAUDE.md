# @tradeglot/extension-api

Types for extension authors (`ExtensionContext`, `defineExtension`, overlay and report shapes) and the manifest checker.

- Public entries: `src/index.ts` (browser-safe types and `defineExtension`), `src/manifest.ts` (`checkManifest(tomlText)`, Node)
- `context.ts`: everything `activate(ctx)` receives; `CONTEXT_MEMBERS` lists its namespaces for tests
- No trading, account, signing or deploy API may ever be added (test `context.test.ts`)
- Test: `pnpm --filter @tradeglot/extension-api test`
- Depends on: ajv, smol-toml (manifest checker only).

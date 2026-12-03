# Glot Extension API

The public API for Glot Studio extensions: the manifest format, the permissions, and the TypeScript types an extension is written against. Samples live in the `glot-extension-samples` repository.

> **Status: draft 0.1, in development.** Glot Studio extensions are not available yet. Names and shapes may change until 1.0 is frozen.

## Five extension points in 1.0

| Point           | Example                                               |
| --------------- | ----------------------------------------------------- |
| Panels          | A correlation matrix or a notes panel in the side bar |
| Commands        | "Insert a risk block template" in the command palette |
| Chart overlays  | Session shading, custom levels                        |
| Report sections | A custom metric computed from the backtest report     |
| Themes          | Editor and interface colors (data only, no code)      |

## Safe by design

Extensions run in a sandbox and see only what their manifest permits: chart drawing, reading candles, plotted series or the report, reading the active file, proposing an edit (the user accepts or rejects a diff), and calling listed HTTPS hosts. **No permission exists to place, change or cancel orders, read broker accounts or credentials, sign packages or deploy a strategy**, so no extension can ask for one.

## What is in this repository

| Path                                                           | Content                                                                                                              |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| [`spec/extension-api-1.0.md`](spec/extension-api-1.0.md)       | The specification: points, manifest, permissions, sandbox, registry                                                  |
| [`schema/manifest.schema.json`](schema/manifest.schema.json)   | JSON Schema for the parsed `glot-extension.toml`                                                                     |
| [`examples/glot-extension.toml`](examples/glot-extension.toml) | A manifest for a chart overlay                                                                                       |
| [`packages/extension-api`](packages/extension-api)             | `@tradeglot/extension-api`: types, `defineExtension`, and `checkManifest` (from `@tradeglot/extension-api/manifest`) |

```ts
import { defineExtension } from "@tradeglot/extension-api";

export default defineExtension({
  activate(ctx) {
    ctx.commands.register("hello", () => ctx.log("Hello from my extension"));
  },
});
```

The package is not on npm yet; use it from this repository until the first release.

## Develop

```bash
pnpm install
just check
```

License: Apache 2.0. Contributions need a signed [CLA](CLA.md); see [CONTRIBUTING.md](CONTRIBUTING.md). Names and logos: [TRADEMARKS.md](TRADEMARKS.md).

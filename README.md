<!-- tradeglot:header -->
<div align="center">

# Glot Extension API

**Manifest, permissions and TypeScript types for Glot Studio extensions. Safe by design: no extension can trade.**

[![Status](https://img.shields.io/badge/status-draft%200.1-lightgrey)](#status)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Part of TradeGlot](https://img.shields.io/badge/part%20of-TradeGlot-0b1f3a)](https://github.com/tradeglot)

[Language spec](https://github.com/tradeglot/glot-spec) · [All repositories](https://github.com/tradeglot) · [tradeglot.com](https://tradeglot.com)

</div>
<!-- /tradeglot:header -->

The public API for Glot Studio extensions: the manifest format, the permissions, and the TypeScript types an extension is written against. Samples live in the `glot-extension-samples` repository.

<a id="status"></a>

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

<!-- tradeglot:footer -->

## Part of the Glot language project

Glot is the trading language of [TradeGlot](https://tradeglot.com), the platform that connects traders' accounts, code and AI tools in one place. Glot brings Pine Script and MQL ideas into one deterministic, AI-friendly language; try it in [Glot Studio (Beta)](https://studio-preview.tradeglot.com/). Everything here is in development and may change before 1.0.

<details>
<summary>All open repositories</summary>

| Area                   | Repository                                                                    | What it is                                         |
| ---------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------- |
| Language and standards | [glot-spec](https://github.com/tradeglot/glot-spec)                           | The language specification and grammar             |
|                        | [tgs](https://github.com/tradeglot/tgs)                                       | TradeGlot Standards and conformance suites         |
| Formats and protocols  | [glot-engine-protocol](https://github.com/tradeglot/glot-engine-protocol)     | Front end to engine protocol and TypeScript client |
|                        | [glot-report-schema](https://github.com/tradeglot/glot-report-schema)         | Backtest report format and validator               |
|                        | [glot-candle-format](https://github.com/tradeglot/glot-candle-format)         | Market data format and Python library              |
| Building blocks        | [glot-charts](https://github.com/tradeglot/glot-charts)                       | Financial chart library for the web                |
|                        | **glot-extension-api** (this repository)                                      | API for Glot Studio extensions                     |
|                        | [glot-extension-samples](https://github.com/tradeglot/glot-extension-samples) | Sample extensions                                  |
|                        | [glot-studio](https://github.com/tradeglot/glot-studio)                       | Open web IDE for Glot                              |
|                        | [glot-sdk](https://github.com/tradeglot/glot-sdk)                             | TypeScript, Python and Go SDKs                     |
| AI and learning        | [glot-mcp](https://github.com/tradeglot/glot-mcp)                             | MCP server interface for AI assistants             |
|                        | [mcp-hub](https://github.com/tradeglot/mcp-hub)                               | Hosted TradeGlot MCP server: setup and tools       |
|                        | [glot-skills](https://github.com/tradeglot/glot-skills)                       | Agent Skills for writing Glot                      |
|                        | [glot-examples](https://github.com/tradeglot/glot-examples)                   | Sample indicators and strategies                   |
|                        | [vscode-glot](https://github.com/tradeglot/vscode-glot)                       | VS Code extension                                  |

</details>
<!-- /tradeglot:footer -->

<!-- tradeglot:header -->
<div align="center">

# Glot Extension API

**Manifest, permissions and TypeScript types for Glot Studio extensions. Safe by design: no extension can trade.**

[![Status](https://img.shields.io/badge/version-1.0-0b1f3a)](#status)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Part of TradeGlot](https://img.shields.io/badge/part%20of-TradeGlot-0b1f3a)](https://github.com/tradeglot)

[Language spec](https://github.com/tradeglot/glot-spec) · [All repositories](https://github.com/tradeglot) · [tradeglot.com](https://tradeglot.com)

</div>
<!-- /tradeglot:header -->

The public API for Glot Studio extensions: the manifest format, the permissions, and the TypeScript types an extension is written against. Complete extensions to copy are in [glot-extension-samples](https://github.com/tradeglot/glot-extension-samples).

<a id="status"></a>

> **Version 1.0, stable.** Names, types and rules are fixed; 1.x only adds ([compatibility](spec/extension-api-1.0.md#7-compatibility)). Extensions run today in [Glot Studio](https://studio-preview.tradeglot.com/), which is in beta: open the Extensions tab in the side bar. Changes: [CHANGELOG.md](CHANGELOG.md).

## Five extension points

| Point           | Example                                                 |
| --------------- | ------------------------------------------------------- |
| Panels          | Bar statistics or reference rates beside the chart      |
| Commands        | "Insert a risk block" from the command palette or a key |
| Chart overlays  | Session shading, custom levels                          |
| Report sections | A custom metric computed from the backtest report       |
| Themes          | Interface colors (data only, no code)                   |

## Safe by design

Extensions run in a sandbox and see only what their manifest permits: chart drawing, reading candles, plotted series or the report, reading the active file, proposing an edit (the user accepts or rejects a diff), and calling listed HTTPS hosts. **No permission exists to place, change or cancel orders, read broker accounts or credentials, sign packages or deploy a strategy**, so no extension can ask for one.

## Write one

```ts
import { defineExtension } from "@tradeglotnpm/extension-api";

export default defineExtension({
  activate(ctx) {
    ctx.commands.register("hello", () => ctx.log("Hello from my extension"));
  },
});
```

1. Copy the closest [sample](https://github.com/tradeglot/glot-extension-samples) and edit its `glot-extension.toml`.
2. Bundle the code into the one file `main` names, and check the folder with `glot-extension check .`.
3. In Glot Studio, open Extensions, choose **Load from a folder** and pick your folder.
4. To publish, open a pull request that adds your folder to [`extensions/`](https://github.com/tradeglot/glot-studio/tree/main/extensions) in Glot Studio.

Install the package from npm: `npm install --save-dev @tradeglotnpm/extension-api` ([npm page](https://www.npmjs.com/package/@tradeglotnpm/extension-api)).

## What is in this repository

| Path                                                           | Content                                                                                                          |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [`spec/extension-api-1.0.md`](spec/extension-api-1.0.md)       | The specification: points, manifest, permissions, sandbox, limits, themes, registry                              |
| [`schema/`](schema)                                            | JSON Schemas for the parsed `glot-extension.toml` and for theme files                                            |
| [`examples/glot-extension.toml`](examples/glot-extension.toml) | A manifest for a chart overlay                                                                                   |
| [`packages/extension-api`](packages/extension-api)             | `@tradeglotnpm/extension-api`: types, manifest and package checks, a test host, and the `glot-extension` command |
| [`CHANGELOG.md`](CHANGELOG.md)                                 | Changes by version                                                                                               |

## Develop

```bash
pnpm install
just check
```

License: Apache 2.0. Contributions need a signed [CLA](CLA.md); see [CONTRIBUTING.md](CONTRIBUTING.md). Names and logos: [TRADEMARKS.md](TRADEMARKS.md).

<!-- tradeglot:footer -->

## Part of the Glot language project

Glot is the trading language of [TradeGlot](https://tradeglot.com), the platform that connects traders' accounts, code and AI tools in one place. Glot brings Pine Script and MQL ideas into one deterministic, AI-friendly language; try it in [Glot Studio (Beta)](https://studio-preview.tradeglot.com/). Glot Studio is in beta; each repository states its own version and status.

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

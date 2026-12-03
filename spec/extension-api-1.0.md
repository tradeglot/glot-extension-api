# Glot Extension API 1.0 (draft 0.1)

Status: draft for review · 2026-12-03 · Schema: [manifest.schema.json](../schema/manifest.schema.json) · Types: [`packages/extension-api`](../packages/extension-api/src/index.ts) · Example: [glot-extension.toml](../examples/glot-extension.toml)

> **Draft.** Glot Studio extensions are not available yet. Names and shapes may change until 1.0 is frozen.

An extension adds features to Glot Studio: a panel, a command, a chart overlay, a backtest report section or a theme. Extensions run in a sandbox, see only what their manifest permits, and can never trade.

## 1. Extension points (1.0)

| Point           | Manifest key                 | What it does                                                                  | Runtime API                                                                                                        |
| --------------- | ---------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Panels          | `contributes.panels`         | A view in the side bar or the bottom panel area                               | `ctx.panels.register(id, provider)`; the provider renders into a sandboxed container                               |
| Commands        | `contributes.commands`       | An entry in the command palette, optionally with a keybinding                 | `ctx.commands.register(id, handler)`                                                                               |
| Chart overlays  | `contributes.chartOverlays`  | Drawing on top of the price chart (session shading, levels, labels)           | `ctx.chart.registerOverlay(id, overlay)`; the overlay draws with a restricted 2D surface and the chart's scales    |
| Report sections | `contributes.reportSections` | An extra section in the backtest report, computed from the open report format | `ctx.report.registerSection(id, section)`; the section returns declarative blocks (text, metrics, tables), not DOM |
| Themes          | `contributes.themes`         | Colors for the editor and the interface                                       | Data only: a JSON file of color tokens; no code runs                                                               |

More points (data providers for local backtests, AI tools, code actions and snippets, icon packs) are planned for later minor versions.

## 2. Manifest

Every extension has a `glot-extension.toml` at its root. After parsing, it must validate against [manifest.schema.json](../schema/manifest.schema.json).

```toml
[extension]
id = "lananh.session-shading"      # publisher.name, lowercase
name = "Session shading"
version = "1.2.0"                   # semantic version
publisher = "lananh"
description = "Shades the Asian, London and New York sessions on the chart."
license = "MIT"
api = "^1.0"                        # Glot Extension API range
engine_protocol = "^1.0"            # Glot Engine Protocol range
main = "dist/index.js"              # omit for theme-only extensions

[permissions]
chart.overlay = true
data.read = ["candles"]             # never accounts, never orders
network = ["api.example.com"]       # exact host names only

[[contributes.chartOverlays]]
id = "sessions"
title = "Trading sessions"
```

## 3. Permissions

| Permission       | Grants                                                                                                                             | Needed for                          |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `chart.overlay`  | Drawing on the price chart                                                                                                         | `contributes.chartOverlays`         |
| `data.read`      | Reading `candles` (bars of the chart symbol), `series` (plotted values of the running script), `report` (the open backtest report) | Data the extension computes from    |
| `editor.read`    | Reading the active Glot file                                                                                                       | Linters, explainers                 |
| `editor.propose` | Proposing an edit; the user sees a diff and accepts or rejects it                                                                  | Refactors, templates                |
| `network`        | `fetch` to the listed hosts only (exact names, HTTPS, no wildcards)                                                                | Calling the extension's own service |

The install screen shows every permission before consent. The host enforces them: a call outside the manifest fails, and every engine request an extension causes carries the caller `extension:<id>` (Glot Engine Protocol §6).

**Never available to extensions:** placing, changing or cancelling orders; reading broker accounts, balances or credentials; signing packages; deploying a strategy; bypassing the risk checks. No permission exists for these, so no manifest can ask for them. Paper-trading actions, when offered later, go through a separate permissioned API.

## 4. Runtime and sandbox

- An extension's `main` module exports `activate(ctx)` (and optionally `deactivate()`); `defineExtension` in the types package gives the right shape.
- 1.0 runs each extension in its own sandboxed iframe with a Web Worker for code, no access to the Studio's DOM, storage or cookies, and a content security policy that allows only the hosts in `network`.
- Panels render into a container inside that sandbox; chart overlays and report sections hand data to the host, which draws it.
- Later versions add WebAssembly components (WASI preview 2) as a second runtime with the same API.

## 5. Registry and signing

- Extensions are published to the Glot extension registry as signed packages; only free extensions are listed.
- The registry checks the manifest, the permissions against the contributions, and the signature. A malicious extension can be revoked; the Studio then disables it.
- Updates that add permissions ask for consent again.

## 6. Compatibility

1.x adds optional manifest fields, new extension points and new API members. An extension declares the `api` range it needs; the Studio refuses an extension whose range it cannot satisfy.

## 7. Open questions for review

- Whether panels may use a small set of host UI components instead of free DOM inside the sandbox.
- Rate limits for `network` and for engine calls caused by an extension.
- How themes declare contrast checks.

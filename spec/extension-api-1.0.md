# Glot Extension API 1.0

Status: 1.0 · 2026-12-23 · Schemas: [manifest.schema.json](../schema/manifest.schema.json), [theme.schema.json](../schema/theme.schema.json) · Types: [`packages/extension-api`](../packages/extension-api/src/index.ts) · Example: [glot-extension.toml](../examples/glot-extension.toml) · Changes: [CHANGELOG.md](../CHANGELOG.md)

An extension adds features to Glot Studio: a panel, a command, a chart overlay, a backtest report section or a theme. Extensions run in a sandbox, see only what their manifest permits, and can never trade.

"The host" below is the program that runs the extension: Glot Studio, or another front end that implements this API.

## 1. Extension points

| Point           | Manifest key                 | What it does                                                               | Runtime API                                                                                                                |
| --------------- | ---------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Panels          | `contributes.panels`         | A view in the side bar (`location = "side"`) or the bottom panel area      | `ctx.panels.register(id, provider)`; the provider renders into a sandboxed container (§4.2)                                |
| Commands        | `contributes.commands`       | An action the user starts from the Extensions view, the palette or a key   | `ctx.commands.register(id, handler)`                                                                                       |
| Chart overlays  | `contributes.chartOverlays`  | Drawing on the price chart (session shading, levels, labels)               | `ctx.chart.registerOverlay(id, overlay)`; the overlay draws on a recorded 2D surface with the chart's scales               |
| Report sections | `contributes.reportSections` | An extra section in the backtest report, computed from the report document | `ctx.report.registerSection(id, section)`; the section returns declarative blocks (text, metric, table), which are not DOM |
| Themes          | `contributes.themes`         | Colors for the interface                                                   | Data only: a JSON file of color tokens (§5); no code runs                                                                  |

A contribution must be both declared in the manifest and registered by the code. The host ignores a registration that the manifest does not declare, and writes a `PermissionDenied` line to the output.

**Keybindings.** `keybinding` is `ctrl`, `cmd`, `alt` and `shift` joined by `+`, then one letter or digit, with at least one of `ctrl`, `cmd` or `alt`: `ctrl+alt+r`. `ctrl` is the Ctrl key, or Command on a Mac; `cmd` is only the Command or Windows key. The host's own shortcuts win, and when two extensions ask for the same keys the first one registered gets them.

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
engine_protocol = "^1.0"            # optional, for information
main = "dist/index.js"              # omit for theme-only extensions

[permissions]
chart.overlay = true
data.read = ["candles"]             # never accounts, never orders

[[contributes.chartOverlays]]
id = "sessions"
title = "Trading sessions"
```

Rules the schema cannot express, checked by `checkManifest`:

- `id` starts with `publisher` and a dot.
- `main` is set exactly when a contribution needs code (every point except themes).
- `chartOverlays` needs `chart.overlay`.
- A contribution `id` is used once in the manifest.

`main` and theme paths are relative to the extension's folder and cannot leave it. `main` is **one self-contained ES module**: bundle every import into it, because the host loads that file alone. No file is larger than 512 KB. `checkPackage` and `glot-extension check FOLDER` test all of this.

## 3. Permissions

| Permission       | Grants                                                                                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `chart.overlay`  | Drawing on the price chart                                                                                                                                                           |
| `data.read`      | Any of `candles` (bars of the chart symbol), `series` (plotted values of the running script), `report` (the open backtest report)                                                    |
| `editor.read`    | Reading the active file                                                                                                                                                              |
| `editor.propose` | Proposing an edit; the user sees a diff and accepts or rejects it                                                                                                                    |
| `network`        | `ctx.fetch` to the listed hosts only: exact host names, HTTPS, no wildcards, no IP addresses, at most 10. Requests carry `Origin: null`, so the host must allow any origin with CORS |

The install screen shows every permission before consent, and an update that adds one asks again. The host checks every call:

- A call without its permission rejects with an `Error` whose `name` is `PermissionDenied`.
- A chart overlay without `data.read` "candles" still draws, but `frame.bars` is empty.
- A report section without `data.read` "report" still renders, but its `report` argument is `null`.

**Never available to extensions:** placing, changing or cancelling orders; reading broker accounts, balances or credentials; signing packages; deploying a strategy; bypassing the risk checks. No permission exists for these, so no manifest can ask for them.

## 4. Runtime and sandbox

### 4.1 Life of an extension

`main` exports `activate(ctx)`, and optionally `deactivate()`, as its default export or as named exports; `defineExtension` in the types package gives the right shape. The host calls `activate` when the Studio opens or the user turns the extension on, and `deactivate` when the user turns it off or removes it. It runs in the background frame only, and is not called when the page closes.

Each extension runs in its own iframe with an opaque origin: no access to the host's DOM, storage or cookies. A content security policy allows requests only to the hosts in `network`, inline styles, and images from `data:` and `blob:`. The frame cannot leave its page, open windows or submit forms. Scripts cannot be loaded from elsewhere.

### 4.2 Panels

A panel has its own visible frame. The host runs the extension **again** in that frame, calls `activate`, and then calls the panel's `render(container)`:

- Module variables are not shared between the background frame and a panel's frame. Commands, overlays and report sections registered from a panel's frame are ignored.
- The frame is loaded again each time the panel is shown, so `render` reads fresh data and starts from an empty container.
- Style with the host's colors, given as CSS variables that follow the user's theme: `--tg-bg`, `--tg-surface`, `--tg-surface2`, `--tg-border`, `--tg-text`, `--tg-muted`, `--tg-accent`, `--tg-up` and `--tg-down`.

### 4.3 Limits

The same numbers are exported as `LIMITS`.

| What                                             | Limit                                 |
| ------------------------------------------------ | ------------------------------------- |
| `activate`, one report section, one overlay draw | 5 seconds to answer                   |
| `deactivate`                                     | 1 second, then the sandbox is removed |
| Commands                                         | none; the user may be reading a diff  |
| Canvas operations in one overlay draw            | 5,000; later ones are dropped         |
| Report blocks per section, rows per table        | 50 and 200; later ones are not shown  |
| One log message                                  | 2,000 characters                      |

Overlay drawing is recorded in the sandbox and replayed on the chart. The surface's properties can be set but not read back.

### 4.4 Data

- `Bar.time` is the open time in Unix ms, UTC. Bars are oldest first. Prices are numbers for computing and drawing only.
- `candles({ from, to })` keeps bars whose open time is in the range, both ends included.
- `series()` maps each plot title to one value per bar, in the order of `candles()`, with `null` where nothing was plotted. When two plots share a title, the last one is returned.
- `activeText()` is `null` when no file is open.
- `proposeEdit({ old, new, reason })` rejects with an error when `old` does not occur exactly once in the active file, and otherwise resolves with the user's choice.

## 5. Theme files

A theme file sets interface colors, each written `#rrggbb`: `bg`, `surface`, `surface2`, `border`, `text`, `muted`, `accent` ([theme.schema.json](../schema/theme.schema.json)). A color that is left out keeps the host's own. The theme applies while the host is in the mode named by `kind`, `dark` or `light`.

Buy, sell, paper-trading and real-money colors cannot be set, so no theme can make a sell look like a buy or real money look like paper. `text` and `muted` need a contrast of at least 4.5:1 on every surface color the file sets; `checkTheme` measures it.

## 6. Registry

- The Glot extension registry is a reviewed list. Publishing is a pull request to the [`extensions/`](https://github.com/tradeglot/glot-studio/tree/main/extensions) folder of Glot Studio; TradeGlot reviews the code and the permissions before merging. Only free extensions are listed.
- The index holds a SHA-256 hash for every file, and the host refuses a file that does not match.
- A malicious extension can be revoked; the host then turns it off for everyone.
- While developing, the Studio can also load an extension from a folder on your computer. It asks for the same consent, applies the same sandbox, and forgets the extension when the page is reloaded.

Publisher signatures are reserved for a later version.

## 7. Compatibility

1.x adds optional manifest fields, extension points, permissions and API members; it never removes one or changes its meaning. An extension declares the `api` range it needs, and the host refuses an extension whose range it cannot satisfy. An extension that uses a member added in 1.n declares `^1.n`.

Planned for later minor versions: events when the chart or the active file changes, storage per extension, more points (data providers for local backtests, AI tools, snippets, icon packs), and WebAssembly components as a second runtime.

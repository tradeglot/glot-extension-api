# Changelog

All changes to the Glot Extension API, its schemas and the `@tradeglotnpm/extension-api` package. The API follows the [spec](spec/extension-api-1.0.md) §7: 1.x only adds.

## 1.0.0 (2026-12-23)

The first stable version. The five extension points, the permissions and the context members are the ones of the draft; this version writes down how the Studio runs them and tightens what was loose.

Changed since draft 0.1:

- Panels: `render` returns nothing or a promise. It no longer returns a `Disposable`, which no host called.
- Keybindings need at least one of `ctrl`, `cmd` or `alt`, so an extension cannot take over plain typing.
- `main` and theme paths cannot leave the extension's folder; `network` entries cannot be IP addresses.
- Theme files have a schema: seven interface colors, `#rrggbb`, with a contrast check. Buy, sell, paper and real-money colors are not themeable.
- The registry is described as it works: review by pull request and a SHA-256 hash per file. Publisher signatures are reserved.

Added:

- Spec: the panel life cycle, limits, `PermissionDenied`, what an overlay or report section gets without `data.read`, the time range of `candles`, and CORS for `network`.
- Package: `checkPackage`, `checkTheme`, `testHost`, `LIMITS`, `THEME_TOKENS`, the `Manifest` type and the `glot-extension check` command. The package is now named `@tradeglotnpm/extension-api` and has a build.

## 0.1 (2026-12-03)

- First draft: manifest schema, permissions, TypeScript types and the manifest checker.

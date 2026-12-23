# glot-extension-api: rules for AI agents and developers

Public Glot Extension API 1.0: spec, JSON Schemas for manifests and themes, example manifest, and the `@tradeglotnpm/extension-api` package (types, checks, test host, `glot-extension` command). Samples are in `glot-extension-samples`.

## Commands

| Task                        | Command                                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------------------------- |
| Check before reporting done | `just check` (format, lint, typecheck, tests of changed packages, repository checks)                      |
| Test the package            | `pnpm --filter @tradeglotnpm/extension-api test`                                                          |
| Test one case               | `pnpm --filter @tradeglotnpm/extension-api test -t "wildcard"`                                            |
| Build and check `dist/`     | `pnpm --filter @tradeglotnpm/extension-api build && pnpm --filter @tradeglotnpm/extension-api check-dist` |

The samples and Glot Studio carry a built copy in `vendor/extension-api/` until the package is on npm: after a change here run `node scripts/export-package.mjs ../glot-studio/vendor/extension-api` (and the same for `glot-extension-samples`).

## Module map

| Path                     | Responsibility                                     | May depend on                           |
| ------------------------ | -------------------------------------------------- | --------------------------------------- |
| `spec/`                  | The specification                                  | none                                    |
| `schema/`                | `manifest.schema.json`, `theme.schema.json`        | none                                    |
| `packages/extension-api` | Types, `checkManifest`, `checkPackage`, `testHost` | ajv, smol-toml, es-module-lexer, schema |

## Rules

- Spec, schema, types and checker change together; keep the example manifest valid.
- Never add a permission or context member that can trade, read accounts or credentials, sign or deploy.
- 1.0 is released: 1.x only adds (spec §7), and every change goes in `CHANGELOG.md`.
- The spec describes what Glot Studio does; a change to a limit or a rule needs the matching Studio change.
- Publishing (npm, release tags) only with the owner's approval; the release workflow runs on `v*` tags or by hand on main.
- Public repository rules: no internal paths, records or plan details (`python3 scripts/check_public.py`).
- Files under 400 lines; functions under ~80 lines. Docs, comments and commits in US English.
- Do not read `pnpm-lock.yaml`, `**/node_modules/**`.

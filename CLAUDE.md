# glot-extension-api: rules for AI agents and developers

Public Glot Extension API: spec, manifest JSON Schema, example manifest, and the `@tradeglot/extension-api` package (types plus manifest checker). Samples are in `glot-extension-samples`.

## Commands

| Task                        | Command                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------ |
| Check before reporting done | `just check` (format, lint, typecheck, tests of changed packages, repository checks) |
| Test the package            | `pnpm --filter @tradeglot/extension-api test`                                        |
| Test one case               | `pnpm --filter @tradeglot/extension-api test -t "wildcard"`                          |

## Module map

| Path                     | Responsibility                            | May depend on          |
| ------------------------ | ----------------------------------------- | ---------------------- |
| `spec/`                  | The specification                         | none                   |
| `schema/`                | `manifest.schema.json`                    | none                   |
| `packages/extension-api` | Types, `defineExtension`, `checkManifest` | ajv, smol-toml, schema |

## Rules

- Spec, schema, types and checker change together; keep the example manifest valid.
- Never add a permission or context member that can trade, read accounts or credentials, sign or deploy.
- 1.x is additive: new optional fields, points and members only.
- Public repository rules: no internal paths, records or plan details (`python3 scripts/check_public.py`).
- Files under 400 lines; functions under ~80 lines. Docs, comments and commits in US English.
- Do not read `pnpm-lock.yaml`, `**/node_modules/**`.

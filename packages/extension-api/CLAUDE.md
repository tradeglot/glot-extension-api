# @tradeglotnpm/extension-api

What extension authors install: types, checks and a test host.

- Public entries: `src/index.ts` (types, `defineExtension`, `LIMITS`; browser-safe, no dependencies), `src/manifest.ts` (`checkManifest`, `checkTheme`; Node and browsers), `src/package.ts` (`checkPackage(dir)`; Node), `src/testing.ts` (`testHost`), `src/cli.ts` (`glot-extension check`)
- `context.ts`: everything `activate(ctx)` receives; `CONTEXT_MEMBERS` lists its namespaces for tests
- No trading, account, signing or deploy API may ever be added (test `context.test.ts`)
- `testHost` must refuse what the Studio refuses; change both together
- Test: `pnpm --filter @tradeglotnpm/extension-api test`; build: `build`, then `check-dist`
- Depends on: ajv, smol-toml, es-module-lexer (checks only).

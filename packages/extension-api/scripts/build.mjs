// Builds dist/: one ES module per public entry with the schemas inlined, plus declarations.
import { execFileSync } from "node:child_process";
import { chmodSync, cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
await build({
  entryPoints: ["index", "manifest", "package", "testing", "cli"].map((n) =>
    join(root, "src", `${n}.ts`),
  ),
  outdir: dist,
  bundle: true,
  splitting: true,
  packages: "external",
  format: "esm",
  platform: "neutral",
  external: ["node:*"],
  target: "es2022",
  logLevel: "warning",
});
chmodSync(join(dist, "cli.js"), 0o755);

// tsc keeps the path from the repository root because the schemas sit outside src/.
const tmp = mkdtempSync(join(tmpdir(), "extension-api-"));
execFileSync("tsc", ["-p", "tsconfig.build.json", "--outDir", tmp], {
  cwd: root,
  stdio: "inherit",
});
cpSync(join(tmp, "packages/extension-api/src"), dist, { recursive: true });
rmSync(tmp, { recursive: true, force: true });
console.log("built @tradeglotnpm/extension-api into dist/");

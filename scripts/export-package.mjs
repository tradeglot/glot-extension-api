// Builds @tradeglotnpm/extension-api and copies what npm would get into another repository, for
// use before a release is on npm. Usage: node scripts/export-package.mjs ../other/vendor/extension-api
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

if (!process.argv[2]) {
  console.error("usage: node scripts/export-package.mjs DESTINATION");
  process.exit(2);
}
const dest = resolve(process.argv[2]);
const root = fileURLToPath(new URL("..", import.meta.url));
const pkgDir = join(root, "packages/extension-api");
execFileSync("pnpm", ["-s", "--filter", "@tradeglotnpm/extension-api", "build"], {
  cwd: root,
  stdio: "inherit",
});
const {
  scripts: _s,
  devDependencies: _d,
  publishConfig: _p,
  ...pkg
} = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
rmSync(join(dest, "dist"), { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
cpSync(join(pkgDir, "dist"), join(dest, "dist"), { recursive: true });
cpSync(join(pkgDir, "README.md"), join(dest, "README.md"));
for (const f of ["LICENSE", "NOTICE"]) cpSync(join(root, f), join(dest, f));
writeFileSync(join(dest, "package.json"), `${JSON.stringify(pkg, null, 2)}\n`);
const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root }).toString();
writeFileSync(join(dest, "VERSION"), `${pkg.version} ${commit}`);
console.log(`exported ${pkg.name} ${pkg.version} to ${dest}`);

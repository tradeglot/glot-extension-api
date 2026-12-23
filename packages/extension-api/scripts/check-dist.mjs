// Checks the built package the way a user gets it: entries load in Node, the author entry has no
// dependencies, declarations exist, and the command line tool accepts and refuses folders.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const fail = (m) => {
  console.error(`FAIL ${m}`);
  process.exitCode = 1;
};
for (const [name, entry] of Object.entries(pkg.exports)) {
  if (typeof entry === "string") continue;
  await import(join(root, entry.default));
  if (!existsSync(join(root, entry.types))) fail(`${name} has no declarations`);
}
const author = readFileSync(join(root, "dist/index.js"), "utf8");
if (/from\s*"[^.]/.test(author)) fail("the author entry imports a dependency");

const cli = join(root, pkg.bin["glot-extension"]);
const dir = mkdtempSync(join(tmpdir(), "glot-extension-"));
writeFileSync(
  join(dir, "glot-extension.toml"),
  readFileSync(join(root, "../../examples/glot-extension.toml"), "utf8").replace("dist/", ""),
);
writeFileSync(join(dir, "index.js"), "export default { activate() {} };");
const out = execFileSync("node", [cli, "check", dir], { encoding: "utf8" });
if (!out.startsWith("ok ")) fail(`the tool printed ${out}`);
writeFileSync(join(dir, "index.js"), 'import "./other.js"; export default {};');
if (spawnSync("node", [cli, "check", dir]).status !== 1) fail("the tool accepted an import");
rmSync(dir, { recursive: true });
if (!process.exitCode) console.log(`dist/ of ${pkg.name} ${pkg.version} is fine`);

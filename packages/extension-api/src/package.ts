// Checks a whole extension folder the way the registry does (Node): the manifest, the files it
// names, their size, the theme colors, and that the main module is one self-contained ES module.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { init, parse } from "es-module-lexer";
import { LIMITS } from "./limits.js";
import { checkManifest, checkTheme, type Manifest } from "./manifest.js";

export interface PackageCheck {
  ok: boolean;
  errors: string[];
  manifest?: Manifest;
}

/** The main module is loaded on its own, so every import has to be bundled into it. */
async function moduleErrors(path: string, code: string): Promise<string[]> {
  await init;
  let imports, exports;
  try {
    [imports, exports] = parse(code);
  } catch (e) {
    return [`${path}: not a valid ES module (${(e as Error).message.split("\n")[0]})`];
  }
  const errors = imports
    .filter((i) => i.d !== -2) // import.meta
    .map((i) => `${path}: imports ${i.n ? `"${i.n}"` : "a module"}; bundle it into this file`);
  if (!exports.some((e) => e.n === "default" || e.n === "activate"))
    errors.push(`${path}: has no default export and no activate()`);
  return errors;
}

export async function checkPackage(dir: string): Promise<PackageCheck> {
  const toml = join(dir, "glot-extension.toml");
  if (!existsSync(toml)) return { ok: false, errors: ["glot-extension.toml is missing"] };
  const check = checkManifest(readFileSync(toml, "utf8"));
  if (!check.ok) return { ok: false, errors: check.errors };
  const { manifest } = check;
  const errors: string[] = [];
  const read = (path: string): string | null => {
    const file = join(dir, path);
    if (!existsSync(file)) {
      errors.push(`${path}: missing`);
      return null;
    }
    const bytes = readFileSync(file);
    if (bytes.length > LIMITS.fileBytes) errors.push(`${path}: larger than 512 KB`);
    return bytes.toString("utf8");
  };
  const { main } = manifest.extension;
  const code = main ? read(main) : null;
  if (main && code !== null) errors.push(...(await moduleErrors(main, code)));
  for (const { path } of manifest.contributes.themes ?? []) {
    const text = read(path);
    if (text === null) continue;
    try {
      errors.push(...checkTheme(JSON.parse(text)).map((e) => `${path}: ${e}`));
    } catch {
      errors.push(`${path}: not valid JSON`);
    }
  }
  return { ok: errors.length === 0, errors, manifest };
}

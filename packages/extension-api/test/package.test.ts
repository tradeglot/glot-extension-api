import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkPackage } from "../src/package";

const example = readFileSync(
  new URL("../../../examples/glot-extension.toml", import.meta.url),
  "utf8",
).replace("dist/", "");
const theme = `
[[contributes.themes]]
id = "night"
title = "Night"
kind = "dark"
path = "night.json"
`;

describe("checkPackage", () => {
  let dir: string;
  const put = (name: string, text: string) => writeFileSync(join(dir, name), text);
  const errors = async () => (await checkPackage(dir)).errors;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "glot-extension-"));
    put("glot-extension.toml", example);
    put("index.js", "export default { activate() {} };");
  });
  afterEach(() => rmSync(dir, { recursive: true }));

  it("accepts a self-contained module, with a default or a named export", async () => {
    expect(await errors()).toEqual([]);
    put("index.js", "export function activate() { return import.meta.url; }");
    expect(await errors()).toEqual([]);
  });

  it("refuses imports, because the host loads the one file alone", async () => {
    put("index.js", 'import { a } from "./a.js"; export default { activate: a };');
    expect(await errors()).toEqual(['index.js: imports "./a.js"; bundle it into this file']);
    put("index.js", 'export default { activate: () => import("https://example.com/x.js") };');
    expect((await errors())[0]).toMatch(/imports "https/);
  });

  it("refuses broken, empty, missing and oversized modules", async () => {
    put("index.js", "export default {");
    expect((await errors())[0]).toMatch(/not a valid ES module/);
    put("index.js", "const x = 1;");
    expect((await errors())[0]).toMatch(/no default export/);
    put("index.js", `export default 1; //${"x".repeat(512 * 1024)}`);
    expect((await errors())[0]).toMatch(/larger than 512 KB/);
    rmSync(join(dir, "index.js"));
    expect(await errors()).toEqual(["index.js: missing"]);
  });

  it("checks the theme files the manifest names", async () => {
    put("glot-extension.toml", example + theme);
    expect(await errors()).toEqual(["night.json: missing"]);
    put("night.json", '{ "up": "#ff0000" }');
    expect((await errors())[0]).toMatch(/^night.json: /);
    put("night.json", '{ "bg": "#101010", "text": "#f0f0f0" }');
    expect(await errors()).toEqual([]);
  });

  it("names a missing manifest", async () => {
    rmSync(join(dir, "glot-extension.toml"));
    expect(await errors()).toEqual(["glot-extension.toml is missing"]);
  });
});

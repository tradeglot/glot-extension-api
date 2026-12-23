import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { THEME_TOKENS } from "../src";
import { checkManifest, checkTheme, contrast, themeSchema } from "../src/manifest";

const example = readFileSync(
  new URL("../../../examples/glot-extension.toml", import.meta.url),
  "utf8",
);
const withPermission = (line: string) =>
  checkManifest(example.replace("[permissions]", `[permissions]\n${line}`));
const withKey = (key: string) =>
  checkManifest(
    `${example}\n[[contributes.commands]]\nid = "c"\ntitle = "C"\nkeybinding = "${key}"\n`,
  );

describe("checkManifest", () => {
  it("accepts the example manifest", () => {
    expect(checkManifest(example).errors).toEqual([]);
  });

  it("refuses permissions that do not exist, such as trading or accounts", () => {
    expect(withPermission("orders.place = true").ok).toBe(false);
    const accounts = example.replace('data.read = ["candles"]', 'data.read = ["account"]');
    expect(checkManifest(accounts).ok).toBe(false);
  });

  it("accepts exact network hosts only", () => {
    expect(withPermission('network = ["data-api.example.com"]').ok).toBe(true);
    for (const host of ["*.example.com", "https://example.com", "192.168.1.1", "localhost"])
      expect(withPermission(`network = ["${host}"]`).ok, host).toBe(false);
  });

  it("refuses a chart overlay without the chart.overlay permission", () => {
    const r = checkManifest(example.replace("chart.overlay = true\n", ""));
    expect(r.errors).toContain(
      "/permissions/chart/overlay must be true to contribute chart overlays",
    );
  });

  it("refuses an id outside the publisher's namespace", () => {
    const r = checkManifest(
      example.replace('id = "lananh.session-shading"', 'id = "other.session-shading"'),
    );
    expect(r.errors).toContain("/extension/id must start with the publisher name and a dot");
  });

  it("refuses a main module outside the extension's folder", () => {
    for (const main of ["../index.js", "/index.js", "dist/../../index.js", "./index.js"])
      expect(checkManifest(example.replace("dist/index.js", main)).ok, main).toBe(false);
    expect(checkManifest(example.replace("dist/index.js", "dist/a..b.js")).ok).toBe(true);
  });

  it("refuses keybindings that would take over typing", () => {
    for (const key of ["ctrl+alt+r", "cmd+1", "shift+alt+k"])
      expect(withKey(key).errors, key).toEqual([]);
    for (const key of ["r", "shift+r", "ctrl+", "ctrl+enter"])
      expect(withKey(key).ok, key).toBe(false);
  });

  it("reports TOML syntax errors", () => {
    expect(checkManifest("[extension\nid=").errors[0]).toMatch(/^TOML:/);
  });
});

describe("checkTheme", () => {
  it("lists the same tokens in the schema and the types", () => {
    expect(Object.keys(themeSchema.properties as object)).toEqual([...THEME_TOKENS]);
  });

  it("refuses market and money colors, and values that are not #rrggbb", () => {
    expect(checkTheme({ bg: "#000000", text: "#ffffff" })).toEqual([]);
    for (const token of ["up", "down", "real", "paper"])
      expect(checkTheme({ [token]: "#000000" }), token).not.toEqual([]);
    expect(checkTheme({ bg: "black" })).not.toEqual([]);
    expect(checkTheme({})).not.toEqual([]);
  });

  it("measures contrast", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrast("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
    expect(checkTheme({ bg: "#ffffff", muted: "#999999" })[0]).toMatch(/2\.85:1/);
  });
});

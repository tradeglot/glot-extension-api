import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkManifest } from "../src/manifest";

const example = readFileSync(
  new URL("../../../examples/glot-extension.toml", import.meta.url),
  "utf8",
);

describe("checkManifest", () => {
  it("accepts the example manifest", () => {
    expect(checkManifest(example).errors).toEqual([]);
  });

  it("refuses a permission that does not exist, such as trading", () => {
    const r = checkManifest(example.replace("[permissions]", "[permissions]\norders.place = true"));
    expect(r.ok).toBe(false);
  });

  it("refuses data.read of accounts", () => {
    const r = checkManifest(example.replace('data.read = ["candles"]', 'data.read = ["account"]'));
    expect(r.ok).toBe(false);
  });

  it("refuses wildcard network hosts", () => {
    const r = checkManifest(
      example.replace("[permissions]", '[permissions]\nnetwork = ["*.example.com"]'),
    );
    expect(r.ok).toBe(false);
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

  it("reports TOML syntax errors", () => {
    expect(checkManifest("[extension\nid=").errors[0]).toMatch(/^TOML:/);
  });
});

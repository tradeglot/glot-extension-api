import { describe, expect, it } from "vitest";
import { LIMITS } from "../src";
import type { Manifest } from "../src/manifest";
import { testHost } from "../src/testing";

const manifest = (over: Partial<Manifest> = {}): Manifest => ({
  extension: {
    id: "me.tool",
    name: "Tool",
    version: "1.0.0",
    publisher: "me",
    description: "A tool",
    license: "MIT",
    api: "^1.0",
    main: "index.js",
  },
  contributes: {
    chartOverlays: [{ id: "o", title: "O" }],
    reportSections: [{ id: "r", title: "R" }],
  },
  ...over,
});
const bar = (time: number) => ({ time, open: 1, high: 2, low: 0, close: 1 });
const candles = [bar(1000), bar(2000), bar(3000)];
const denied = { name: "PermissionDenied" };

describe("testHost", () => {
  it("rejects every call the manifest does not permit", async () => {
    const { ctx } = testHost(manifest());
    await expect(ctx.data.candles()).rejects.toMatchObject(denied);
    await expect(ctx.data.series()).rejects.toMatchObject(denied);
    await expect(ctx.editor.activeText()).rejects.toMatchObject(denied);
    await expect(ctx.editor.proposeEdit({ old: "a", new: "b", reason: "" })).rejects.toMatchObject(
      denied,
    );
    await expect(ctx.fetch("https://example.com/")).rejects.toMatchObject(denied);
    expect(() => ctx.commands.register("c", () => undefined)).toThrow(/not declared/);
  });

  it("gives candles in an inclusive time range", async () => {
    const { ctx } = testHost(manifest({ permissions: { data: { read: ["candles"] } } }), {
      candles,
    });
    const times = (await ctx.data.candles({ from: 2000, to: 3000 })).map((b) => b.time);
    expect(times).toEqual([2000, 3000]);
  });

  it("hides bars and the report from code without data.read", async () => {
    let bars = -1;
    let seen: unknown = "unset";
    const host = testHost(manifest({ permissions: { chart: { overlay: true } } }), { candles });
    host.ctx.chart.registerOverlay("o", {
      draw(f) {
        bars = f.bars.length;
        f.surface.fillStyle = "#ffffff";
        for (let i = 0; i < LIMITS.overlayOperations + 5; i++) f.surface.fillRect(i, 0, 1, 1);
      },
    });
    host.ctx.report.registerSection("r", { render: (r) => ((seen = r), []) });
    const ops = host.drawOverlay("o");
    expect(bars).toBe(0);
    expect(ops[0]).toEqual(["=fillStyle", "#ffffff"]);
    expect(ops).toHaveLength(LIMITS.overlayOperations);
    await host.renderReport("r", { schema: "glot-report/1.0" });
    expect(seen).toBeNull();
  });

  it("checks that an edit matches once, and fetches only listed hosts over HTTPS", async () => {
    const permissions = { editor: { propose: true }, network: ["api.example.com"] };
    const { ctx, proposed } = testHost(manifest({ permissions }), {
      file: { path: "a.glot", text: "x x y" },
      answer: "rejected",
      fetch: () => new Response("ok"),
    });
    await expect(ctx.editor.proposeEdit({ old: "x", new: "z", reason: "" })).rejects.toThrow(
      /exactly once/,
    );
    expect(await ctx.editor.proposeEdit({ old: "y", new: "z", reason: "r" })).toBe("rejected");
    expect(proposed).toHaveLength(1);
    expect(await (await ctx.fetch("https://api.example.com/v1")).text()).toBe("ok");
    await expect(ctx.fetch("http://api.example.com/")).rejects.toThrow(/https only/);
    await expect(ctx.fetch("https://evil.example.com/")).rejects.toMatchObject(denied);
  });
});

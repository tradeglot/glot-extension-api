// A stand-in for the Studio in an extension's own tests: it enforces the manifest the way the
// host does and records what the extension registers, logs, proposes and fetches.
import type {
  Bar,
  ChartOverlay,
  CommandHandler,
  Disposable,
  ExtensionContext,
  OverlayFrame,
  OverlaySurface,
  PanelProvider,
  ProposedEdit,
  ReportSection,
} from "./context.js";
import { LIMITS } from "./limits.js";
import type { Manifest } from "./manifest.js";

export interface TestData {
  candles?: Bar[];
  series?: Record<string, (number | null)[]>;
  /** The active file, or null when none is open. */
  file?: { path: string; text: string } | null;
  /** The user's answer to proposed edits; "accepted" by default. */
  answer?: "accepted" | "rejected";
  /** Answers `ctx.fetch` for hosts the manifest lists. */
  fetch?: (url: string, init?: RequestInit) => Response | Promise<Response>;
}

export interface TestHost {
  ctx: ExtensionContext;
  commands: Map<string, CommandHandler>;
  panels: Map<string, PanelProvider>;
  chartOverlays: Map<string, ChartOverlay>;
  reportSections: Map<string, ReportSection>;
  logs: string[];
  proposed: ProposedEdit[];
  /** Runs the overlay on the test candles, all visible, and returns what it drew. The bars are
   * empty without `data.read` "candles", as in the Studio. */
  drawOverlay(id: string, view?: Partial<OverlayView>): SurfaceOperation[];
  /** Renders a report section; `report` arrives as null without `data.read` "report". */
  renderReport(id: string, report: unknown): Promise<Awaited<ReturnType<ReportSection["render"]>>>;
}

export interface OverlayView {
  width: number;
  height: number;
  theme: "dark" | "light";
}

/** A method call as `[name, ...arguments]`, a property as `["=name", value]`. */
export type SurfaceOperation = [string, ...unknown[]];

function denied(what: string): Error {
  const e = new Error(`PermissionDenied: ${what}`);
  e.name = "PermissionDenied";
  return e;
}

const CALLS = "beginPath moveTo lineTo rect fill stroke fillRect fillText save restore".split(" ");
const PROPERTIES = "fillStyle strokeStyle lineWidth globalAlpha font".split(" ");

function recordingSurface(): { surface: OverlaySurface; operations: SurfaceOperation[] } {
  const operations: SurfaceOperation[] = [];
  const add = (op: SurfaceOperation) => {
    if (operations.length < LIMITS.overlayOperations) operations.push(op);
  };
  const surface = {};
  for (const name of CALLS)
    Object.defineProperty(surface, name, { value: (...args: unknown[]) => add([name, ...args]) });
  for (const name of PROPERTIES)
    Object.defineProperty(surface, name, {
      set: (v: unknown) => add([`=${name}`, v]),
      get: () => undefined,
    });
  return { surface: surface as OverlaySurface, operations };
}

/** A context for `manifest` (from `checkManifest`), answering from `data`. */
export function testHost(manifest: Manifest, data: TestData = {}): TestHost {
  const permissions = manifest.permissions ?? {};
  const reads = (kind: "candles" | "series" | "report") =>
    permissions.data?.read?.includes(kind) ?? false;
  const registry =
    <T>(map: Map<string, T>, point: keyof Manifest["contributes"]) =>
    (id: string, value: T): Disposable => {
      if (!manifest.contributes[point]?.some((c) => c.id === id))
        throw denied(`${point} "${id}" is not declared in the manifest`);
      map.set(id, value);
      return { dispose: () => void map.delete(id) };
    };
  const commands: TestHost["commands"] = new Map();
  const panels: TestHost["panels"] = new Map();
  const chartOverlays: TestHost["chartOverlays"] = new Map();
  const reportSections: TestHost["reportSections"] = new Map();
  const logs: string[] = [];
  const proposed: ProposedEdit[] = [];
  const candles = data.candles ?? [];
  const file = data.file ?? null;

  const ctx: ExtensionContext = {
    extension: { id: manifest.extension.id, version: manifest.extension.version },
    log: (message) => void logs.push(String(message).slice(0, LIMITS.logCharacters)),
    commands: { register: registry(commands, "commands") },
    panels: { register: registry(panels, "panels") },
    chart: { registerOverlay: registry(chartOverlays, "chartOverlays") },
    report: { registerSection: registry(reportSections, "reportSections") },
    data: {
      candles: async (range) => {
        if (!reads("candles")) throw denied("data.read candles");
        const { from = -Infinity, to = Infinity } = range ?? {};
        return candles.filter((b) => b.time >= from && b.time <= to);
      },
      series: async () => {
        if (!reads("series")) throw denied("data.read series");
        return data.series ?? {};
      },
    },
    editor: {
      activeText: async () => {
        if (!permissions.editor?.read) throw denied("editor.read");
        return file;
      },
      proposeEdit: async (edit) => {
        if (!permissions.editor?.propose) throw denied("editor.propose");
        if (!file) return "rejected";
        if (file.text.split(edit.old).length !== 2)
          throw new Error("`old` must occur exactly once");
        proposed.push(edit);
        return data.answer ?? "accepted";
      },
    },
    fetch: async (url, init) => {
      const { protocol, host } = new URL(url);
      if (protocol !== "https:") throw new Error("https only");
      if (!permissions.network?.includes(host)) throw denied(`network ${host}`);
      if (!data.fetch) throw new Error("no fetch in this test");
      return data.fetch(url, init);
    },
  };

  const registered = <T>(map: Map<string, T>, id: string): T => {
    const value = map.get(id);
    if (!value) throw new Error(`not registered: ${id}`);
    return value;
  };
  return {
    ctx,
    commands,
    panels,
    chartOverlays,
    reportSections,
    logs,
    proposed,
    drawOverlay(id, view = {}) {
      const { width = 800, height = 400, theme = "dark" } = view;
      const hi = Math.max(...candles.map((b) => b.high));
      const lo = Math.min(...candles.map((b) => b.low));
      const { surface, operations } = recordingSurface();
      const frame: OverlayFrame = {
        surface,
        bars: reads("candles") ? candles : [],
        firstIndex: 0,
        x: (i) => ((i + 0.5) * width) / Math.max(1, candles.length),
        y: (price) => ((hi - price) / (hi - lo || 1)) * height,
        width,
        height,
        theme,
      };
      registered(chartOverlays, id).draw(frame);
      return operations;
    },
    async renderReport(id, report) {
      return registered(reportSections, id).render(reads("report") ? report : null);
    },
  };
}

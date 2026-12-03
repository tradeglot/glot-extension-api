// What an extension's `activate(ctx)` receives (spec §1, §3, §4). Every member is gated by the
// manifest permissions; a call outside them rejects with a PermissionDenied error.
// There is no trading, account, signing or deploy API, by design (spec §3).

export interface Disposable {
  dispose(): void;
}

/** Bars as the chart shows them. Times are Unix ms UTC; prices are numbers for computing
 * and drawing only. */
export interface Bar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

/** A command handler; `args` come from the palette or another extension's call. */
export type CommandHandler = (args?: unknown) => void | Promise<void>;

/** Renders a panel into a container inside the extension's sandbox. */
export interface PanelProvider {
  render(container: HTMLElement): void | Disposable;
}

/** What an overlay may draw on (a subset of CanvasRenderingContext2D). */
export type OverlaySurface = Pick<
  CanvasRenderingContext2D,
  | "beginPath"
  | "moveTo"
  | "lineTo"
  | "rect"
  | "fill"
  | "stroke"
  | "fillRect"
  | "fillText"
  | "save"
  | "restore"
  | "fillStyle"
  | "strokeStyle"
  | "lineWidth"
  | "globalAlpha"
  | "font"
>;

export interface OverlayFrame {
  surface: OverlaySurface;
  /** Bars currently visible, oldest first, and the index of the first one in the series. */
  bars: Bar[];
  firstIndex: number;
  /** Chart scales: bar index to x pixel, price to y pixel. */
  x(barIndex: number): number;
  y(price: number): number;
  width: number;
  height: number;
  theme: "dark" | "light";
}

export interface ChartOverlay {
  draw(frame: OverlayFrame): void;
}

/** Declarative report blocks; the host renders them in the report's style. */
export type ReportBlock =
  | { kind: "text"; text: string }
  | { kind: "metric"; label: string; value: string; hint?: string }
  | { kind: "table"; columns: string[]; rows: string[][] };

export interface ReportSection {
  /** `report` is a glot-report 1.0 document (see the glot-report-schema repository). */
  render(report: unknown): ReportBlock[] | Promise<ReportBlock[]>;
}

export interface ProposedEdit {
  /** Exact text that occurs once in the active file, and its replacement. */
  old: string;
  new: string;
  /** Shown to the user above the diff. */
  reason: string;
}

export interface ExtensionContext {
  readonly extension: { readonly id: string; readonly version: string };
  /** Writes to the extension's output channel. */
  log(message: string): void;
  readonly commands: { register(id: string, handler: CommandHandler): Disposable };
  readonly panels: { register(id: string, provider: PanelProvider): Disposable };
  /** Needs `chart.overlay`. */
  readonly chart: { registerOverlay(id: string, overlay: ChartOverlay): Disposable };
  readonly report: { registerSection(id: string, section: ReportSection): Disposable };
  readonly data: {
    /** Needs `data.read` with "candles". Bars of the chart's current symbol and timeframe. */
    candles(range?: { from?: number; to?: number }): Promise<Bar[]>;
    /** Needs `data.read` with "series". Plotted values of the running script, by plot title. */
    series(): Promise<Record<string, (number | null)[]>>;
  };
  readonly editor: {
    /** Needs `editor.read`. */
    activeText(): Promise<{ path: string; text: string } | null>;
    /** Needs `editor.propose`. The user sees a diff and accepts or rejects it. */
    proposeEdit(edit: ProposedEdit): Promise<"accepted" | "rejected">;
  };
  /** Needs `network`; only the listed hosts, HTTPS only. */
  fetch(url: string, init?: RequestInit): Promise<Response>;
}

/** The namespaces an extension context has. Kept as data so tests can check that no trading,
 * account or deploy namespace is ever added. */
export const CONTEXT_MEMBERS = [
  "extension",
  "log",
  "commands",
  "panels",
  "chart",
  "report",
  "data",
  "editor",
  "fetch",
] as const satisfies readonly (keyof ExtensionContext)[];

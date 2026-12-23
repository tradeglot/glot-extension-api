// Checks a glot-extension.toml and theme files: syntax, the JSON Schemas, then the rules a schema
// cannot express (spec §2, §3, §5). Works in Node and in browsers.
import { Ajv2020, type ErrorObject } from "ajv/dist/2020.js";
import { parse } from "smol-toml";
import manifestJson from "../../../schema/manifest.schema.json" with { type: "json" };
import themeJson from "../../../schema/theme.schema.json" with { type: "json" };
import type { ThemeFile } from "./limits.js";

export const manifestSchema: Record<string, unknown> = manifestJson;
export const themeSchema: Record<string, unknown> = themeJson;

const ajv = new Ajv2020({ allErrors: true, strict: false });
const validateManifest = ajv.compile(manifestSchema);
const validateTheme = ajv.compile(themeSchema);

export interface Contribution {
  id: string;
  title: string;
}

/** The parsed manifest. */
export interface Manifest {
  extension: {
    id: string;
    name: string;
    version: string;
    publisher: string;
    description: string;
    license: string;
    api: string;
    engine_protocol?: string;
    main?: string;
    homepage?: string;
  };
  permissions?: {
    chart?: { overlay?: boolean };
    data?: { read?: ("candles" | "series" | "report")[] };
    editor?: { read?: boolean; propose?: boolean };
    network?: string[];
  };
  contributes: {
    panels?: (Contribution & { location: "side" | "bottom" })[];
    commands?: (Contribution & { keybinding?: string })[];
    chartOverlays?: Contribution[];
    reportSections?: Contribution[];
    themes?: (Contribution & { kind: "dark" | "light"; path: string })[];
  };
}

export type ManifestCheck =
  { ok: true; errors: []; manifest: Manifest } | { ok: false; errors: string[] };

const CODE_POINTS = ["panels", "commands", "chartOverlays", "reportSections"] as const;

const schemaErrors = (errors: ErrorObject[] | null | undefined) =>
  (errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message ?? ""}`);

function crossChecks(m: Manifest): string[] {
  const errors: string[] = [];
  const c = m.contributes;
  if (!m.extension.id.startsWith(`${m.extension.publisher}.`)) {
    errors.push("/extension/id must start with the publisher name and a dot");
  }
  if (c.chartOverlays?.length && !m.permissions?.chart?.overlay) {
    errors.push("/permissions/chart/overlay must be true to contribute chart overlays");
  }
  const needsCode = CODE_POINTS.some((k) => (c[k]?.length ?? 0) > 0);
  if (needsCode && !m.extension.main)
    errors.push("/extension/main is required for code contributions");
  if (!needsCode && m.extension.main) errors.push("/extension/main is set but nothing needs code");
  const seen = new Set<string>();
  for (const [kind, items] of Object.entries(c)) {
    for (const item of items ?? []) {
      if (seen.has(item.id)) errors.push(`/contributes/${kind}: id "${item.id}" is used twice`);
      seen.add(item.id);
    }
  }
  return errors;
}

/** Checks an already parsed manifest. */
export function checkManifestData(data: unknown): ManifestCheck {
  if (!validateManifest(data)) return { ok: false, errors: schemaErrors(validateManifest.errors) };
  const manifest = data as unknown as Manifest;
  const errors = crossChecks(manifest);
  return errors.length ? { ok: false, errors } : { ok: true, errors: [], manifest };
}

/** Checks the text of a glot-extension.toml file. */
export function checkManifest(tomlText: string): ManifestCheck {
  let data: unknown;
  try {
    data = parse(tomlText);
  } catch (e) {
    return { ok: false, errors: [`TOML: ${(e as Error).message.split("\n")[0]}`] };
  }
  return checkManifestData(data);
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two `#rrggbb` colors, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Checks a parsed theme file: known tokens, `#rrggbb` colors, and at least 4.5:1 between the
 * text and surface colors it sets. */
export function checkTheme(data: unknown): string[] {
  if (!validateTheme(data)) return schemaErrors(validateTheme.errors);
  const theme = data as ThemeFile;
  const errors: string[] = [];
  for (const fg of ["text", "muted"] as const)
    for (const bg of ["bg", "surface", "surface2"] as const) {
      const [a, b] = [theme[fg], theme[bg]];
      if (!a || !b) continue;
      const ratio = contrast(a, b);
      if (ratio < 4.5)
        errors.push(`/${fg} on /${bg} has contrast ${ratio.toFixed(2)}:1; 4.5:1 is the minimum`);
    }
  return errors;
}

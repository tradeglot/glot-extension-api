// Checks a glot-extension.toml: TOML syntax, the JSON Schema, then the rules a schema cannot
// express (spec §2–3). The registry runs the same checks before it accepts a package.
import { readFileSync } from "node:fs";
import { Ajv2020 } from "ajv/dist/2020.js";
import { parse } from "smol-toml";

export const manifestSchema = JSON.parse(
  readFileSync(new URL("../../../schema/manifest.schema.json", import.meta.url), "utf8"),
) as Record<string, unknown>;

const validateSchema = new Ajv2020({ allErrors: true, strict: false }).compile(manifestSchema);

interface Manifest {
  extension: { id: string; publisher: string; main?: string };
  permissions?: { chart?: { overlay?: boolean }; network?: string[] };
  contributes: Record<string, { id: string }[] | undefined>;
}

export interface ManifestCheck {
  ok: boolean;
  errors: string[];
  manifest?: unknown;
}

function crossChecks(m: Manifest): string[] {
  const errors: string[] = [];
  const c = m.contributes;
  if (!m.extension.id.startsWith(`${m.extension.publisher}.`)) {
    errors.push("/extension/id must start with the publisher name and a dot");
  }
  if (c.chartOverlays?.length && !m.permissions?.chart?.overlay) {
    errors.push("/permissions/chart/overlay must be true to contribute chart overlays");
  }
  const needsCode = ["panels", "commands", "chartOverlays", "reportSections"].some(
    (k) => (c[k]?.length ?? 0) > 0,
  );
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

/** Checks the text of a glot-extension.toml file. */
export function checkManifest(tomlText: string): ManifestCheck {
  let manifest: unknown;
  try {
    manifest = parse(tomlText);
  } catch (e) {
    return { ok: false, errors: [`TOML: ${(e as Error).message.split("\n")[0]}`] };
  }
  if (!validateSchema(manifest)) {
    const errors = (validateSchema.errors ?? []).map(
      (e) => `${e.instancePath || "/"} ${e.message ?? ""}`,
    );
    return { ok: false, errors, manifest };
  }
  const errors = crossChecks(manifest as Manifest);
  return { ok: errors.length === 0, errors, manifest };
}

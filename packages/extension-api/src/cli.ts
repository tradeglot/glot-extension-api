#!/usr/bin/env node
// glot-extension check DIR...: runs the registry's checks on extension folders.
import { checkPackage } from "./package.js";

const [command, ...dirs] = process.argv.slice(2);
if (command !== "check" || !dirs.length) {
  console.error("Usage: glot-extension check FOLDER [FOLDER...]");
  process.exit(2);
}
let failed = false;
for (const dir of dirs) {
  const { ok, errors, manifest } = await checkPackage(dir);
  if (ok) console.log(`ok ${manifest!.extension.id} ${manifest!.extension.version}`);
  else {
    failed = true;
    console.error(`${dir}:\n${errors.map((e) => `  ${e}`).join("\n")}`);
  }
}
process.exit(failed ? 1 : 0);

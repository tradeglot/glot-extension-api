import { describe, expect, it } from "vitest";
import { CONTEXT_MEMBERS, defineExtension } from "../src";

describe("extension context", () => {
  it("has no trading, account, signing or deploy member", () => {
    const forbidden = /order|trade|account|broker|sign|deploy|credential|wallet/i;
    expect(CONTEXT_MEMBERS.filter((m) => forbidden.test(m))).toEqual([]);
  });

  it("defineExtension keeps the module shape", async () => {
    const calls: string[] = [];
    const ext = defineExtension({ activate: () => void calls.push("activate") });
    await ext.activate({} as never);
    expect(calls).toEqual(["activate"]);
  });
});

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { applyStandingPreviewTitle, isStandingPreviewBase, withPreviewMark } from "./siteBrand.ts";

const BRAND_PHRASE = "流放手札 · Exile\u2019s Ledger";
const PREVIEW_PHRASE = `${BRAND_PHRASE} \u00b7 \u6e2c\u8a66\u7248`;

function readRepoFile(relativeToHere: string) {
  return readFileSync(new URL(relativeToHere, import.meta.url), "utf8");
}

describe("standing preview brand", () => {
  it("recognizes only the standing preview base", () => {
    expect(isStandingPreviewBase("/exiles-ledger/preview/")).toBe(true);
    expect(isStandingPreviewBase("/exiles-ledger/preview")).toBe(true);
    expect(isStandingPreviewBase("/preview/")).toBe(true);
    expect(isStandingPreviewBase("/exiles-ledger/")).toBe(false);
    expect(isStandingPreviewBase("/")).toBe(false);
    expect(isStandingPreviewBase("/exiles-ledger/pr-preview/pr-24/")).toBe(false);
    expect(isStandingPreviewBase("/exiles-ledger/pr-preview/pr-13/")).toBe(false);
    expect(isStandingPreviewBase("/exiles-ledger/preview/endgame/")).toBe(false);
    expect(isStandingPreviewBase("//exiles-ledger/preview/")).toBe(false);
    expect(isStandingPreviewBase("")).toBe(false);
  });

  it("appends the traditional suffix after the bilingual brand", () => {
    expect(withPreviewMark(BRAND_PHRASE, "/exiles-ledger/preview/")).toBe(PREVIEW_PHRASE);
    expect(withPreviewMark(PREVIEW_PHRASE, "/exiles-ledger/preview/")).toBe(PREVIEW_PHRASE);
    expect(withPreviewMark(BRAND_PHRASE, "/exiles-ledger/")).toBe(BRAND_PHRASE);
    expect(withPreviewMark(BRAND_PHRASE, "/exiles-ledger/pr-preview/pr-24/")).toBe(BRAND_PHRASE);
    expect(PREVIEW_PHRASE).not.toContain("\u6d4b\u8bd5\u7248");
    expect(PREVIEW_PHRASE).not.toContain("Preview");
  });

  it("rewrites only the standing preview document title", () => {
    const html = readRepoFile("../index.html");
    expect(applyStandingPreviewTitle(html, "/exiles-ledger/")).toBe(html);
    expect(applyStandingPreviewTitle(html, "/")).toBe(html);
    expect(applyStandingPreviewTitle(html, "/exiles-ledger/pr-preview/pr-24/")).toBe(html);

    const preview = applyStandingPreviewTitle(html, "/exiles-ledger/preview/");
    expect(preview).toContain(`<title>${PREVIEW_PHRASE}</title>`);
    expect(preview.replace(`<title>${PREVIEW_PHRASE}</title>`, `<title>${BRAND_PHRASE}</title>`)).toBe(html);
    expect(applyStandingPreviewTitle(preview, "/exiles-ledger/preview/")).toBe(preview);
  });

  it("wires the title rewrite into the preview build", () => {
    const viteConfig = readRepoFile("../vite.config.ts");
    expect(viteConfig).toContain("applyStandingPreviewTitle");
  });
});

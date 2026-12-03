import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { applyPreviewTitle, isPreviewBase, withPreviewMark } from "./siteBrand.ts";

const BRAND_PHRASE = "流放手札 · Exile\u2019s Ledger";
const PREVIEW_PHRASE = `${BRAND_PHRASE} \u00b7 \u6e2c\u8a66\u7248`;

function readRepoFile(relativeToHere: string) {
  return readFileSync(new URL(relativeToHere, import.meta.url), "utf8");
}

describe("preview brand", () => {
  it("recognizes standing and pull-request preview bases", () => {
    expect(isPreviewBase("/exiles-ledger/preview/")).toBe(true);
    expect(isPreviewBase("/exiles-ledger/preview")).toBe(true);
    expect(isPreviewBase("/preview/")).toBe(true);
    expect(isPreviewBase("/exiles-ledger/pr-preview/pr-24/")).toBe(true);
    expect(isPreviewBase("/exiles-ledger/pr-preview/pr-28/")).toBe(true);
    expect(isPreviewBase("/poe2-regex/pr-preview/pr-13/")).toBe(true);
    expect(isPreviewBase("/exiles-ledger/")).toBe(false);
    expect(isPreviewBase("/")).toBe(false);
    expect(isPreviewBase("/exiles-ledger/preview/endgame/")).toBe(false);
    expect(isPreviewBase("/exiles-ledger/pr-preview/")).toBe(false);
    expect(isPreviewBase("//exiles-ledger/preview/")).toBe(false);
    expect(isPreviewBase("")).toBe(false);
  });

  it("appends the traditional suffix after the bilingual brand", () => {
    expect(withPreviewMark(BRAND_PHRASE, "/exiles-ledger/preview/")).toBe(PREVIEW_PHRASE);
    expect(withPreviewMark(PREVIEW_PHRASE, "/exiles-ledger/preview/")).toBe(PREVIEW_PHRASE);
    expect(withPreviewMark(BRAND_PHRASE, "/exiles-ledger/pr-preview/pr-28/")).toBe(PREVIEW_PHRASE);
    expect(withPreviewMark(BRAND_PHRASE, "/exiles-ledger/")).toBe(BRAND_PHRASE);
    expect(PREVIEW_PHRASE).not.toContain("\u6d4b\u8bd5\u7248");
    expect(PREVIEW_PHRASE).not.toContain("Preview");
  });

  it("rewrites preview document titles and leaves the official title untouched", () => {
    const html = readRepoFile("../index.html");
    expect(applyPreviewTitle(html, "/exiles-ledger/")).toBe(html);
    expect(applyPreviewTitle(html, "/")).toBe(html);

    const preview = applyPreviewTitle(html, "/exiles-ledger/preview/");
    expect(preview).toContain(`<title>${PREVIEW_PHRASE}</title>`);
    expect(preview.replace(`<title>${PREVIEW_PHRASE}</title>`, `<title>${BRAND_PHRASE}</title>`)).toBe(html);
    expect(applyPreviewTitle(preview, "/exiles-ledger/preview/")).toBe(preview);

    const pullRequest = applyPreviewTitle(html, "/exiles-ledger/pr-preview/pr-28/");
    expect(pullRequest).toContain(`<title>${PREVIEW_PHRASE}</title>`);
    expect(pullRequest.replace(`<title>${PREVIEW_PHRASE}</title>`, `<title>${BRAND_PHRASE}</title>`)).toBe(html);
  });

  it("wires the title rewrite into the preview build", () => {
    const viteConfig = readRepoFile("../vite.config.ts");
    expect(viteConfig).toContain("applyPreviewTitle");
  });
});

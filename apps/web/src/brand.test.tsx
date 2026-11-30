import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import AppLayout from "./components/AppLayout.tsx";
import { MESSAGES } from "./i18n.tsx";

const CHINESE_BRAND = "流放手札";
const ENGLISH_BRAND = "Exile\u2019s Ledger";
const BRAND_PHRASE = `${CHINESE_BRAND} \u00b7 ${ENGLISH_BRAND}`;
const FORMER_BRAND = "流亡手札";

function readRepoFile(relativeToHere: string) {
  return readFileSync(new URL(relativeToHere, import.meta.url), "utf8");
}

describe("site brand", () => {
  it("uses the exact characters 流放手札 with the existing English name", () => {
    expect([...CHINESE_BRAND].map((character) => character.codePointAt(0))).toEqual([
      0x6d41, 0x653e, 0x624b, 0x672d,
    ]);
    expect(ENGLISH_BRAND).toBe("Exile\u2019s Ledger");
    expect(BRAND_PHRASE).toBe("流放手札 · Exile\u2019s Ledger");
  });

  it("puts the bilingual brand in the document title", () => {
    const html = readRepoFile("../index.html");
    expect(html).toContain(`<title>${BRAND_PHRASE}</title>`);
    expect(html).not.toContain(FORMER_BRAND);
  });

  it("names the site in Chinese copy and the masthead", () => {
    expect(MESSAGES["zh-Hant"].brand).toBe(CHINESE_BRAND);
    expect(MESSAGES["zh-Hant"].homeTitle).toBe(CHINESE_BRAND);
    expect(MESSAGES.en.brand).toBe(ENGLISH_BRAND);
    expect(MESSAGES.en.homeTitle).toBe(ENGLISH_BRAND);

    render(
      <MemoryRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<div>home</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: BRAND_PHRASE })).toHaveAttribute("href", "/showcase");
  });

  it("presents the site brand in the README without rewriting the game name", () => {
    const readme = readRepoFile("../../../README.md");
    expect(readme.startsWith(`# ${BRAND_PHRASE}\n`)).toBe(true);
    expect(readme).toContain("流亡 2 / 流放之路 2 正則工具");
    expect(readme).not.toContain(FORMER_BRAND);
  });
});

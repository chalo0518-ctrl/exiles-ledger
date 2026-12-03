import { readFileSync } from "node:fs";
import { useEffect, type ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import AppLayout from "./components/AppLayout.tsx";
import { LocaleProvider, MESSAGES, type UiLocale } from "./i18n.tsx";

const CHINESE_BRAND = "流放手札";
const ENGLISH_BRAND = "Exile\u2019s Ledger";
const BRAND_PHRASE = `${CHINESE_BRAND} \u00b7 ${ENGLISH_BRAND}`;
const PREVIEW_SUFFIX = "\u6e2c\u8a66\u7248";
const PREVIEW_PHRASE = `${BRAND_PHRASE} \u00b7 ${PREVIEW_SUFFIX}`;
const SIMPLIFIED_SUFFIX = "\u6d4b\u8bd5\u7248";
const FORMER_BRAND = "流亡手札";

function readRepoFile(relativeToHere: string) {
  return readFileSync(new URL(relativeToHere, import.meta.url), "utf8");
}

function PageTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = pathname.endsWith("/crafting") ? "裝備製作" : BRAND_PHRASE;
  }, [pathname]);
  return <h1>{MESSAGES["zh-Hant"].homeTitle}</h1>;
}

function renderBrand({
  baseUrl,
  path = "/",
  locale,
  child,
}: {
  baseUrl?: string;
  path?: string;
  locale?: UiLocale;
  child?: ReactNode;
}) {
  return render(
    <LocaleProvider initialLocale={locale}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<AppLayout baseUrl={baseUrl} />}>
            <Route index element={child ?? <PageTitle />} />
            <Route path="early" element={child ?? <PageTitle />} />
            <Route path="early/chapters" element={child ?? <PageTitle />} />
            <Route path="endgame/crafting" element={child ?? <PageTitle />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </LocaleProvider>,
  );
}

describe("site brand", () => {
  it("uses the exact characters 流放手札 with the existing English name", () => {
    expect([...CHINESE_BRAND].map((character) => character.codePointAt(0))).toEqual([
      0x6d41, 0x653e, 0x624b, 0x672d,
    ]);
    expect([...PREVIEW_SUFFIX].map((character) => character.codePointAt(0))).toEqual([
      0x6e2c, 0x8a66, 0x7248,
    ]);
    expect(PREVIEW_SUFFIX).not.toBe(SIMPLIFIED_SUFFIX);
    expect(ENGLISH_BRAND).toBe("Exile\u2019s Ledger");
    expect(BRAND_PHRASE).toBe("流放手札 · Exile\u2019s Ledger");
    expect(PREVIEW_PHRASE).toBe("流放手札 · Exile\u2019s Ledger · 測試版");
  });

  it("puts the bilingual brand in the document title", () => {
    const html = readRepoFile("../index.html");
    expect(html).toContain(`<title>${BRAND_PHRASE}</title>`);
    expect(html).not.toContain(FORMER_BRAND);
    expect(html).not.toContain(PREVIEW_SUFFIX);
    expect(html).not.toContain(SIMPLIFIED_SUFFIX);
  });

  it("names the site in Chinese copy and the masthead", () => {
    expect(MESSAGES["zh-Hant"].brand).toBe(CHINESE_BRAND);
    expect(MESSAGES["zh-Hant"].homeTitle).toBe(CHINESE_BRAND);
    expect(MESSAGES.en.brand).toBe(ENGLISH_BRAND);
    expect(MESSAGES.en.homeTitle).toBe(ENGLISH_BRAND);

    renderBrand({});

    expect(screen.getByRole("link", { name: BRAND_PHRASE })).toHaveAttribute("href", "/");
    expect(document.title).toBe(BRAND_PHRASE);
    expect(screen.getByRole("heading", { name: CHINESE_BRAND })).toBeInTheDocument();
  });

  it("keeps the official title and header when a child route sets a document title", () => {
    renderBrand({ baseUrl: "/exiles-ledger/", path: "/endgame/crafting" });

    expect(document.title).toBe(BRAND_PHRASE);
    expect(screen.getByRole("link", { name: BRAND_PHRASE })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: PREVIEW_PHRASE })).not.toBeInTheDocument();
    expect(document.querySelector(".ledger-brand-preview")).toBeNull();
    expect(screen.getByRole("heading", { name: CHINESE_BRAND })).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(PREVIEW_SUFFIX);
    expect(document.body.textContent).not.toContain(SIMPLIFIED_SUFFIX);
    expect(document.title).not.toContain("Preview");
  });

  it("marks the standing preview title and header, including after a child route updates the title", async () => {
    const user = userEvent.setup();
    renderBrand({ baseUrl: "/exiles-ledger/preview/", path: "/endgame/crafting" });

    expect(document.title).toBe(PREVIEW_PHRASE);
    expect(screen.getByRole("link", { name: PREVIEW_PHRASE })).toHaveAttribute("href", "/");
    expect(document.querySelector(".ledger-brand-preview")).toHaveTextContent(PREVIEW_SUFFIX);
    expect(screen.getByRole("heading", { name: CHINESE_BRAND })).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(SIMPLIFIED_SUFFIX);
    expect(document.title).not.toContain("Preview");

    await user.click(screen.getByRole("button", { name: "開荒流程" }));
    await user.click(screen.getByRole("link", { name: MESSAGES["zh-Hant"].earlyChapters }));

    expect(document.title).toBe(PREVIEW_PHRASE);
    expect(screen.getByRole("link", { name: PREVIEW_PHRASE })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: CHINESE_BRAND })).toBeInTheDocument();
  });

  it("keeps 測試版 on the bilingual header when the locale is English", async () => {
    const user = userEvent.setup();
    renderBrand({ baseUrl: "/exiles-ledger/preview/", locale: "en" });

    expect(document.title).toBe(PREVIEW_PHRASE);
    expect(screen.getByRole("link", { name: PREVIEW_PHRASE })).toBeInTheDocument();


    expect(document.title).not.toContain("Preview");
    await user.click(screen.getByRole("button", { name: "Campaign" }));
    expect(screen.getByRole("link", { name: MESSAGES.en.earlyChapters })).toBeInTheDocument();
    expect(MESSAGES.en.homeTitle).toBe(ENGLISH_BRAND);
  });

  it("marks pull request preview titles and headers", () => {
    renderBrand({ baseUrl: "/exiles-ledger/pr-preview/pr-28/", path: "/endgame/crafting" });

    expect(document.title).toBe(PREVIEW_PHRASE);
    expect(screen.getByRole("link", { name: PREVIEW_PHRASE })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: CHINESE_BRAND })).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(SIMPLIFIED_SUFFIX);
    expect(document.title).not.toContain("Preview");
  });

  it("presents the site brand in the README without rewriting the game name", () => {
    const readme = readRepoFile("../../../README.md");
    expect(readme.startsWith(`# ${BRAND_PHRASE}\n`)).toBe(true);
    expect(readme).toContain("流亡 2 / 流放之路 2 正則工具");
    expect(readme).not.toContain(FORMER_BRAND);
  });
});

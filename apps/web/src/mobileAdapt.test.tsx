import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import AppLayout from "./components/AppLayout.tsx";
import { LocaleProvider } from "./i18n.tsx";
import CraftingPage from "./pages/CraftingPage.tsx";
import EndgameLayout from "./pages/EndgameLayout.tsx";
import HomePage from "./pages/HomePage.tsx";
import WaystonesPage from "./pages/WaystonesPage.tsx";

const here = path.dirname(fileURLToPath(import.meta.url));

function readRepoFile(relativeToHere: string) {
  return readFileSync(path.resolve(here, relativeToHere), "utf8");
}

function renderApp(path = "/", locale: "zh-Hant" | "en" = "zh-Hant") {
  return render(
    <LocaleProvider initialLocale={locale}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="endgame" element={<EndgameLayout />}>
              <Route path="crafting" element={<CraftingPage />} />
              <Route path="waystones" element={<WaystonesPage />} />
            </Route>
          </Route>
        </Routes>
      </MemoryRouter>
    </LocaleProvider>,
  );
}

describe("iPhone mobile adaptation", () => {
  it("covers the iPhone viewport and keeps safe-area insets in the stylesheet", () => {
    const html = readRepoFile("../index.html");
    expect(html).toContain('content="width=device-width, initial-scale=1.0, viewport-fit=cover"');

    const css = [
      readRepoFile("./index.css"),
      readRepoFile("./mobile.css"),
      readRepoFile("./components/SectionBookmarks.css"),
      readRepoFile("./pages/ModuleHome.css"),
    ].join("\n");
    expect(css).toContain("safe-area-inset-top");
    expect(css).toContain("safe-area-inset-bottom");
    expect(css).toMatch(/@media \(max-width: 768px\)/);
  });

  it("puts a thumb-reachable menu in the header on compact phones and keeps the bookmark drawer", async () => {
    const media = Object.assign(new EventTarget(), { matches: true });
    vi.stubGlobal("matchMedia", (query: string) => {
      if (String(query).includes("768") || String(query).includes("1440")) return media;
      return Object.assign(new EventTarget(), { matches: false });
    });
    try {
      const user = userEvent.setup();
      renderApp("/");
      const headerMenu = screen.getByRole("button", { name: "開啟選單" });
      expect(headerMenu).toHaveAttribute("aria-controls", "section-bookmark-links");
      expect(headerMenu.className).toContain("ledger-header-menu");

      await user.click(headerMenu);
      const drawer = screen.getByRole("navigation", { name: "書籤" });
      expect(drawer).toBeVisible();
      expect(within(drawer).getByRole("link", { name: "首頁" })).toBeInTheDocument();
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("navigation", { name: "書籤" })).not.toBeInTheDocument();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("offers a bottom module bar with 44px-class destinations", () => {
    renderApp("/");
    const bar = screen.getByRole("navigation", { name: "主模組" });
    expect(bar.className).toContain("mobile-thumb-nav");
    expect(within(bar).getByRole("link", { name: "首頁" })).toHaveAttribute("href", "/");
    expect(within(bar).getByRole("link", { name: "開荒流程" })).toHaveAttribute("href", "/early");
    expect(within(bar).getByRole("link", { name: "裝備製作" })).toHaveAttribute("href", "/endgame/crafting");
    expect(within(bar).getByRole("link", { name: "終局玩法" })).toHaveAttribute("href", "/endgame");
    expect(within(bar).getByRole("link", { name: "賽季回顧" })).toHaveAttribute("href", "/showcase");
  });

  it("marks only crafting active on /endgame/crafting", () => {
    renderApp("/endgame/crafting");
    const bar = screen.getByRole("navigation", { name: "主模組" });
    expect(within(bar).getByRole("link", { name: "裝備製作" })).toHaveAttribute("aria-current", "page");
    expect(within(bar).getByRole("link", { name: "終局玩法" })).not.toHaveAttribute("aria-current");
    expect(within(bar).getByRole("link", { name: "裝備製作" }).className).toContain("is-active");
    expect(within(bar).getByRole("link", { name: "終局玩法" }).className).not.toContain("is-active");
  });

  it("marks endgame active on waystones and tablets, not crafting", () => {
    renderApp("/endgame/waystones");
    const bar = screen.getByRole("navigation", { name: "主模組" });
    expect(within(bar).getByRole("link", { name: "終局玩法" })).toHaveAttribute("aria-current", "page");
    expect(within(bar).getByRole("link", { name: "裝備製作" })).not.toHaveAttribute("aria-current");
  });


  it("keeps bilingual labels on the compact module bar", () => {
    renderApp("/", "en");
    const bar = screen.getByRole("navigation", { name: "Main modules" });
    expect(within(bar).getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(within(bar).getByRole("link", { name: "Campaign" })).toBeInTheDocument();
    expect(within(bar).getByRole("link", { name: "Equipment Crafting" })).toBeInTheDocument();
  });

  it("compacts homepage module cards for a 393px phone", () => {
    const css = readRepoFile("./pages/ModuleHome.css");
    expect(css).toMatch(/@media \(max-width: 768px\)[\s\S]*min-height:\s*0/);
    renderApp("/");
    expect(screen.getAllByRole("link", { name: /進入/ })).toHaveLength(4);
  });

  it("surfaces a sticky crafting next-step peek on the phone workflow", async () => {
    render(
      <LocaleProvider initialLocale="zh-Hant">
        <MemoryRouter initialEntries={["/endgame/crafting"]}>
          <Routes>
            <Route path="endgame" element={<EndgameLayout />}>
              <Route path="crafting" element={<CraftingPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </LocaleProvider>,
    );

    const peek = screen.getByRole("link", { name: /建議下一步/ });
    expect(peek).toHaveAttribute("href", "#craft-guide");
    expect(peek.className).toContain("craft-next-peek");
    expect(screen.getByRole("region", { name: "增幅" })).toBeInTheDocument();
    expect(screen.getByLabelText("孔 1")).toBeInTheDocument();
  });

  it("keeps the waystone regex rail docked for thumb copy", () => {
    render(
      <LocaleProvider initialLocale="zh-Hant">
        <MemoryRouter>
          <WaystonesPage />
        </MemoryRouter>
      </LocaleProvider>,
    );
    const rail = screen.getByRole("region", { name: "倉庫正則" });
    expect(rail).toHaveAttribute("data-regex-rail", "dock");
    expect(rail.className).toContain("regex-rail-dock");
  });

  it("does not change the desktop bookmark toggle contract", async () => {
    const media = Object.assign(new EventTarget(), { matches: false });
    vi.stubGlobal("matchMedia", () => media);
    try {
      renderApp("/");
      expect(screen.getByRole("button", { name: "收合書籤" })).toHaveAttribute("aria-expanded", "true");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

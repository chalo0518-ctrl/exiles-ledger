import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import AppLayout from "../components/AppLayout.tsx";
import { LocaleProvider } from "../i18n.tsx";
import seasonArt from "../assets/home-recap.jpg";
import forgeArt from "../assets/home-crafting.jpg";
import campaignArt from "../assets/home-campaign.jpg";
import endgameArt from "../assets/home-endgame.jpg";
import HomePage from "./HomePage.tsx";

function renderHome(locale: "zh-Hant" | "en" = "zh-Hant") {
  return render(
    <LocaleProvider initialLocale={locale}>
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="early" element={<p>early destination</p>} />
            <Route path="showcase/memorial" element={<p>memorial destination</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </LocaleProvider>,
  );
}

describe("vaal-style home layout", () => {
  it("uses a top module nav, featured art cards, and a collapsible catalog", async () => {
    const user = userEvent.setup();
    renderHome();

    const nav = screen.getByRole("navigation", { name: "主模組" });
    const navLinks = within(nav).getAllByRole("link");
    expect(navLinks.map((link) => link.textContent)).toEqual([
      "首頁",
      "賽季回顧",
      "裝備製作",
      "開荒流程",
      "終局玩法",
    ]);
    expect(navLinks.map((link) => link.getAttribute("href"))).toEqual([
      "/",
      "/showcase",
      "/endgame/crafting",
      "/early",
      "/endgame/waystones",
    ]);
    expect(screen.getByRole("link", { name: "流放手札 · Exile’s Ledger" })).toHaveAttribute("href", "/");
    expect(screen.queryByRole("navigation", { name: "書籤" })).not.toBeInTheDocument();

    const home = screen.getByRole("main", { name: "首頁" });
    expect(within(home).getByRole("heading", { level: 1, name: "流放手札" })).toBeInTheDocument();
    expect(within(home).getByText("Exile’s Ledger")).toBeInTheDocument();

    const featured = screen.getByRole("region", { name: "主要入口" });
    const cards = within(featured).getAllByRole("link");
    expect(cards.map((card) => card.getAttribute("href"))).toEqual([
      "/showcase",
      "/endgame/crafting",
      "/early",
      "/endgame/waystones",
    ]);
    expect(cards.map((card) => card.querySelector("img")?.getAttribute("src"))).toEqual([
      seasonArt,
      forgeArt,
      campaignArt,
      endgameArt,
    ]);
    expect(within(cards[0]).getByRole("heading", { name: "賽季回顧" })).toBeInTheDocument();

    const catalog = screen.getByRole("region", { name: "目錄" });
    const seasonToggle = within(catalog).getByRole("button", { name: /賽季回顧/ });
    expect(seasonToggle).toHaveAttribute("aria-expanded", "true");
    const seasons = within(catalog).getByRole("region", { name: "賽季回顧" });
    expect(within(seasons).getAllByRole("link", { name: "版本更新" }).map((link) => link.getAttribute("href"))).toEqual([
      "/showcase/memorial?season=release-1-0#season-update",
      "/showcase/memorial#season-update",
      "/showcase/memorial?season=the-last-of-the-druids#season-update",
    ]);
    expect(within(seasons).getAllByRole("link", { name: "賽季紀念" }).map((link) => link.getAttribute("href"))).toEqual([
      "/showcase/memorial?season=release-1-0#season-build",
      "/showcase/memorial#season-build",
      "/showcase/memorial?season=the-last-of-the-druids#season-build",
    ]);
    expect(within(seasons).getByRole("heading", { name: /1\.0/ })).toBeInTheDocument();

    const campaign = within(catalog).getByRole("region", { name: "開荒流程" });
    expect(within(campaign).getByRole("link", { name: "章節地圖" })).toHaveAttribute("href", "/early/chapters");
    expect(within(campaign).getByRole("link", { name: "開荒技巧" })).toHaveAttribute("href", "/early/tips");
    expect(within(campaign).getByRole("link", { name: "商店裝備篩選" })).toHaveAttribute("href", "/early/vendor");
    expect(within(campaign).getByRole("link", { name: "裝備詞綴" })).toHaveAttribute("href", "/early/gear");

    const crafting = within(catalog).getByRole("region", { name: "裝備製作" });
    expect(within(crafting).getByRole("link", { name: "裝備製作" })).toHaveAttribute("href", "/endgame/crafting");

    const endgame = within(catalog).getByRole("region", { name: "終局玩法" });
    expect(within(endgame).getByRole("link", { name: "換界石" })).toHaveAttribute("href", "/endgame/waystones");
    expect(within(endgame).getByRole("link", { name: "碑牌" })).toHaveAttribute("href", "/endgame/tablets");

    await user.click(within(catalog).getByRole("button", { name: /開荒流程/ }));
    expect(within(catalog).getByRole("button", { name: /開荒流程/ })).toHaveAttribute("aria-expanded", "false");
    expect(within(catalog).queryByRole("link", { name: "章節地圖" })).not.toBeInTheDocument();

    await user.type(screen.getByRole("searchbox", { name: "搜尋頁面" }), "碑牌");
    expect(screen.getByRole("link", { name: "碑牌" })).toHaveAttribute("href", "/endgame/tablets");
    expect(screen.queryByRole("link", { name: "章節地圖" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "版本更新" })).not.toBeInTheDocument();
  });

  it("restores the bookmark sidebar after leaving the home catalog", async () => {
    const user = userEvent.setup();
    renderHome();
    const nav = screen.getByRole("navigation", { name: "主模組" });
    await user.click(within(nav).getByRole("link", { name: "開荒流程" }));
    expect(screen.getByText("early destination")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "書籤" })).toBeInTheDocument();
  });

  it("uses English labels in the same layout", () => {
    renderHome("en");
    const nav = screen.getByRole("navigation", { name: "Main modules" });
    expect(within(nav).getByRole("link", { name: "Campaign" })).toHaveAttribute("href", "/early");
    const home = screen.getByRole("main", { name: "Home" });
    expect(within(home).getByRole("heading", { level: 1, name: "Exile’s Ledger" })).toBeInTheDocument();
    expect(within(home).getByText("流放手札")).toBeInTheDocument();
    const catalog = screen.getByRole("region", { name: "Catalog" });
    expect(within(catalog).getByRole("link", { name: "Chapter maps" })).toHaveAttribute("href", "/early/chapters");
    expect(within(catalog).getByRole("link", { name: "Waystones" })).toHaveAttribute("href", "/endgame/waystones");
    expect(within(catalog).getByRole("link", { name: "Tablets" })).toHaveAttribute("href", "/endgame/tablets");
    expect(screen.queryByRole("navigation", { name: "Bookmarks" })).not.toBeInTheDocument();
  });
});

import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { memorialGear, resolveGem, SEASON_BD_V1, type PaperDollSlotId, type ResolvedGem } from "@poe2-regex/data";
import { LocaleProvider } from "../i18n.tsx";
import EarlyTipsPage from "../pages/EarlyTipsPage.tsx";
import GemChip, { GemText } from "./GemChip.tsx";
import MarketItemCard from "./MarketItemCard.tsx";

const GRANTED: { slot: PaperDollSlotId; zh: string; en: string; slug: string }[] = [
  { slot: "weapon-1-main", zh: "拋法者", en: "Spellslinger", slug: "Spellslinger" },
  { slot: "weapon-1-off", zh: "閃電淨化", en: "Purity of Lightning", slug: "Purity_of_Lightning" },
  { slot: "weapon-2-main", zh: "紀律", en: "Discipline", slug: "Discipline" },
  { slot: "weapon-2-main", zh: "阿茲莫里巨狼", en: "Azmerian Wolf", slug: "Azmerian_Wolf" },
  { slot: "amulet", zh: "元素匯流", en: "Elemental Conflux", slug: "Elemental_Conflux" },
];

describe("gem chronicle chips", () => {
  it.each(GRANTED)("links $en on the memorial item in 繁中 and EN", ({ slot, zh, en, slug }) => {
    const gear = memorialGear(SEASON_BD_V1, slot);
    if (!gear) throw new Error(`missing ${slot}`);
    const { unmount } = render(<MarketItemCard gear={gear} locale="zh-Hant" />);
    const zhLink = screen.getByRole("link", { name: zh });
    expect(zhLink).toHaveAttribute("href", `https://poe2db.tw/tw/${slug}`);
    expect(zhLink).toHaveAttribute("target", "_blank");
    expect(zhLink).not.toHaveAttribute("title");
    expect(zhLink.querySelector("[role='tooltip']")).toBeNull();
    unmount();

    render(<MarketItemCard gear={gear} locale="en" />);
    expect(screen.getByRole("link", { name: en })).toHaveAttribute("href", `https://poe2db.tw/us/${slug}`);
    expect(document.body.textContent).not.toContain("抛法者");
    expect(document.body.textContent).not.toContain("/cn/");
  });

  it("shows the chronicle icon and falls back to a dot when art is missing", () => {
    const spell = resolveGem("Spellslinger", "zh-Hant");
    if (!spell?.iconUrl) throw new Error("expected an icon");
    const { rerender } = render(<GemChip gem={spell} />);
    const image = document.querySelector("img");
    expect(image).toHaveAttribute("src", spell.iconUrl);
    expect(document.querySelector(".gem-dot")).toBeNull();
    if (!image) throw new Error("missing icon");
    fireEvent.error(image);
    expect(document.querySelector("img")).toBeNull();
    expect(document.querySelector(".gem-dot")).toBeTruthy();
    expect(screen.getByRole("link", { name: "拋法者" })).toHaveAttribute("href", "https://poe2db.tw/tw/Spellslinger");

    const missing: ResolvedGem = { ...spell, color: "red", iconUrl: null, kind: "support" };
    rerender(<GemChip gem={missing} />);
    expect(document.querySelector("img")).toBeNull();
    expect(document.querySelector(".gem-chip")).toHaveAttribute("data-color", "red");
    expect(document.querySelector(".gem-dot")).toBeTruthy();
  });

  it("does not open a hover card", async () => {
    const user = userEvent.setup();
    const gem = resolveGem("Discipline", "en");
    if (!gem) throw new Error("missing gem");
    render(<GemChip gem={gem} />);
    await user.hover(screen.getByRole("link", { name: "Discipline" }));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    expect(document.querySelector(".gem-preview, .gem-card")).toBeNull();
  });

  it("renders a shortcode and leaves the surrounding sentence unchanged", () => {
    render(<GemText text="先放 [[gem:紀律]]，再看拋法者。" locale="zh-Hant" />);
    expect(screen.getByRole("link", { name: "紀律" })).toHaveAttribute("href", "https://poe2db.tw/tw/Discipline");
    expect(screen.queryByRole("link", { name: "拋法者" })).not.toBeInTheDocument();
    expect(screen.getByText(/先放/)).toBeInTheDocument();
    expect(screen.getByText(/再看拋法者/)).toBeInTheDocument();
  });

  it("keeps an unknown shortcode as text", () => {
    render(<GemText text="[[gem:Not A Gem]]" locale="en" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("[[gem:Not A Gem]]")).toBeInTheDocument();
  });

  it("does not scan the leveling tips table for gem names", async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider initialLocale="en">
        <EarlyTipsPage />
      </LocaleProvider>,
    );
    expect(document.querySelector(".gem-chip")).toBeNull();
    await user.click(screen.getByRole("tab", { name: /第四章/ }));
    const reward = screen.getByText("硫酸藥劑與 12 等未切割技能寶石");
    expect(reward.closest("a")).toBeNull();
    expect(document.querySelector(".gem-chip")).toBeNull();
    expect(screen.getByRole("link", { name: "編年史第 1 章" })).toHaveAttribute("href", "https://poe2db.tw/tw/Act_1");
    expect(document.body.textContent).not.toContain("推荐");
  });
});

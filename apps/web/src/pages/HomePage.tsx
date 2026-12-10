import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useHomeCatalog } from "../components/homeCatalog.ts";
import { MESSAGES, useLocale } from "../i18n.tsx";
import { SHOWCASE_SEASONS, seasonHref, type ShowcaseSeason } from "./showcaseSeasons.ts";
import seasonArt from "../assets/home-recap.jpg";
import forgeArt from "../assets/home-crafting.jpg";
import campaignArt from "../assets/home-campaign.jpg";
import endgameArt from "../assets/home-endgame.jpg";
import ledgerBrandMark from "../assets/ledger-brand-mark.png";
import "./HomeCatalog.css";

type CatalogLink = { label: string; to: string };
type CatalogRow = { id: string; label: string; caption?: string; links: CatalogLink[] };
type CatalogSection = { id: string; label: string; tone: string; rows: CatalogRow[] };

function seasonCaption(season: ShowcaseSeason, english: boolean) {
  const snap = season.snapshot;
  if (english) return (snap.leagueEn || snap.titleEn || snap.titleZh).replace(/\s*聯盟\s*$/u, "");
  if (snap.titleZh && /[\u4e00-\u9fff]/.test(snap.titleZh)) return snap.titleZh;
  return (snap.leagueZh || snap.titleZh || snap.titleEn).replace(/\s*聯盟\s*$/u, "");
}

function catalogSections(english: boolean): CatalogSection[] {
  const copy = english ? MESSAGES.en : MESSAGES["zh-Hant"];
  const seasonLinks = english
    ? { update: "Season update", memorial: "Season Memorial", recommended: "Build Recommendations" }
    : { update: "版本更新", memorial: "賽季紀念", recommended: "構築推薦" };
  const seasons = [...SHOWCASE_SEASONS].sort((a, b) => Number(b.version) - Number(a.version));
  return [
    {
      id: "showcase",
      label: copy.showcaseNav,
      tone: "season",
      rows: seasons.map((season) => ({
        id: season.id,
        label: season.version,
        caption: seasonCaption(season, english),
        links: [
          { label: seasonLinks.update, to: seasonHref("/showcase/memorial", season.id) + "#season-update" },
          { label: seasonLinks.memorial, to: seasonHref("/showcase/memorial", season.id) + "#season-build" },
          { label: seasonLinks.recommended, to: seasonHref("/showcase/recommended", season.id) + "#season-build" },
        ],
      })),
    },
    {
      id: "crafting",
      label: copy.crafting,
      tone: "craft",
      rows: [{
        id: "crafting",
        label: copy.crafting,
        links: [{ label: copy.crafting, to: "/endgame/crafting" }],
      }],
    },
    {
      id: "campaign",
      label: copy.early,
      tone: "early",
      rows: [
        {
          id: "chapters",
          label: english ? "Chapters" : "章節",
          links: [
            { label: copy.earlyChapters, to: "/early/chapters" },
            { label: copy.earlyTips, to: "/early/tips" },
          ],
        },
        {
          id: "gear",
          label: english ? "Gear" : "裝備",
          links: [
            { label: copy.earlyVendor, to: "/early/vendor" },
            { label: copy.earlyGear, to: "/early/gear" },
          ],
        },
      ],
    },
    {
      id: "endgame",
      label: copy.endgame,
      tone: "end",
      rows: [{
        id: "endgame",
        label: copy.endgame,
        links: [
          { label: copy.endgameWaystones, to: "/endgame/waystones" },
          { label: copy.endgameTablets, to: "/endgame/tablets" },
        ],
      }],
    },
  ];
}

function includes(text: string, query: string) {
  return text.toLowerCase().includes(query);
}

export default function HomePage() {
  useHomeCatalog();
  const { locale, t } = useLocale();
  const english = locale === "en";
  const [query, setQuery] = useState("");
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const sections = useMemo(() => catalogSections(english), [english]);
  const needle = query.trim().toLowerCase();
  const visible = sections.flatMap((section) => {
    if (!needle || includes(section.label, needle)) return [section];
    const rows = section.rows.flatMap((row) => {
      const rowMatches = includes(row.label, needle) || includes(row.caption ?? "", needle);
      if (rowMatches) return [row];
      const links = row.links.filter((link) => includes(link.label, needle));
      return links.length ? [{ ...row, links }] : [];
    });
    return rows.length ? [{ ...section, rows }] : [];
  });
  const searching = needle.length > 0;
  const featured = [
    { path: "/showcase", zh: "賽季回顧", en: "Season Recap", art: seasonArt, blurbZh: "賽季紀念與構築推薦", blurbEn: "Memorial and build notes" },
    { path: "/endgame/crafting", zh: "裝備製作", en: "Crafting", art: forgeArt, blurbZh: "部位、目標詞綴與下一步", blurbEn: "Targets and the next craft step" },
    { path: "/early", zh: "開荒流程", en: "Campaign", art: campaignArt, blurbZh: "章節、商店與開荒詞綴", blurbEn: "Chapters, vendor, and gear" },
    { path: "/endgame/waystones", zh: "終局玩法", en: "Endgame", art: endgameArt, blurbZh: "換界石與碑牌正則", blurbEn: "Waystone and tablet regexes" },
  ];
  const otherBrand = english ? MESSAGES["zh-Hant"].brand : MESSAGES.en.brand;

  return (
    <main className="ledger-catalog-home" aria-label={english ? "Home" : "首頁"}>
      <header className="ledger-home-brand">
        <img src={ledgerBrandMark} alt="" />
        <h1>{t.homeTitle}</h1>
        <p className="ledger-home-alt" lang={english ? "zh-Hant" : "en"}>{otherBrand}</p>
        <p className="ledger-home-kicker">{t.homeKicker}</p>
        <hr className="ledger-home-rule" />
      </header>

      <section className="ledger-feature-row" aria-label={english ? "Featured modules" : "主要入口"}>
        {featured.map((module) => {
          const title = english ? module.en : module.zh;
          return (
            <Link className="ledger-feature-card" to={module.path} key={module.path}>
              <img src={module.art} alt="" />
              <h2>{title}</h2>
              <p>{english ? module.blurbEn : module.blurbZh}</p>
              <span className="ledger-feature-enter">{english ? "Open " + module.en : "進入" + title}</span>
            </Link>
          );
        })}
      </section>

      <section className="ledger-catalog" aria-label={english ? "Catalog" : "目錄"}>
        <div className="ledger-catalog-tools">
          <input
            type="search"
            aria-label={english ? "Search pages" : "搜尋頁面"}
            placeholder={english ? "Search pages" : "搜尋頁面"}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        {visible.map((section) => {
          const open = searching || !closed[section.id];
          const count = section.rows.reduce((sum, row) => sum + row.links.length, 0);
          const panelId = "catalog-" + section.id;
          return (
            <section key={section.id} className="ledger-catalog-section" data-tone={section.tone} aria-label={section.label}>
              <button
                type="button"
                className="ledger-catalog-toggle"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setClosed((previous) => ({ ...previous, [section.id]: open }))}
              >
                <span className="ledger-catalog-chevron" aria-hidden="true">{open ? "▾" : "▸"}</span>
                <span>{section.label}</span>
                <span className="ledger-catalog-count">{count}</span>
              </button>
              <div id={panelId} className="ledger-catalog-panel" hidden={!open}>
                {section.rows.map((row) => (
                  <div className="ledger-catalog-row" key={row.id}>
                    <h3 className="ledger-catalog-label">
                      {row.label}
                      {row.caption ? <span className="ledger-catalog-caption">{row.caption}</span> : null}
                    </h3>
                    <div className="ledger-catalog-links">
                      {row.links.map((link) => (
                        <Link key={link.to} to={link.to}>{link.label}</Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
        {!visible.length && <p className="ledger-catalog-empty">{english ? "No matching page." : "找不到符合的頁面。"}</p>}
      </section>
    </main>
  );
}

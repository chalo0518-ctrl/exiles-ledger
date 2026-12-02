import { useState, type ReactNode } from "react";
import { Link, NavLink, useMatch } from "react-router-dom";
import { useLocale } from "../i18n.tsx";
import { SHOWCASE_SEASONS, seasonHref, type ShowcaseSeason } from "../pages/showcaseSeasons.ts";
import "./SectionBookmarks.css";

export function SeasonBookmarkSearch({ availableSeasons = SHOWCASE_SEASONS, activeId, children }: {
  availableSeasons?: readonly ShowcaseSeason[];
  activeId?: string;
  children?: ReactNode;
} = {}) {
  const { locale } = useLocale();
  const [query, setQuery] = useState("");
  const english = locale === "en";
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const seasons = [...availableSeasons].sort((a, b) => Number(b.version) - Number(a.version)).filter(({ snapshot, version }) =>
    [snapshot.leagueEn, snapshot.leagueZh, snapshot.titleEn, snapshot.titleZh, version]
      .join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="section-bookmark-group">
    <input type="search" aria-label={english ? "Search seasons" : "搜尋賽季"} placeholder="Search" className="bookmark-search"
      value={query} onChange={event => setQuery(event.target.value)} />
    {seasons.map(({ id, snapshot, version }) => {
      const isOpen = expanded[id] ?? (id === activeId);
      const memorialPath = seasonHref("/showcase/memorial", id);
      return <div key={id}>
        <button type="button" className="ledger-bookmark" aria-expanded={isOpen}
          style={{ width: "100%", textAlign: "start" }}
          onClick={() => setExpanded(previous => ({ ...previous, [id]: !isOpen }))}>
          <span aria-hidden="true">{isOpen ? "▾" : "▸"}</span>{" "}
          {snapshot.leagueEn || snapshot.titleEn} · {version}
        </button>
        {isOpen && (id === activeId ? children : (
          <div className="ledger-bookmark-sections">
            <Link className="ledger-bookmark" to={memorialPath + "#season-update"} state={{ seasonEntry: true }}>
              {english ? "Season update" : "版本更新"}
            </Link>
            <Link className="ledger-bookmark" to={memorialPath + "#season-build"}>
              {english ? "Season Memorial" : "賽季紀念"}
            </Link>
            <Link className="ledger-bookmark" to={seasonHref("/showcase/recommended", id) + "#season-build"}>
              {english ? "Build Recommendations" : "構築推薦"}
            </Link>
          </div>
        ))}
      </div>;
    })}
    {!seasons.length && <p>{english ? "No matching season." : "找不到符合的賽季。"}</p>}
  </div>;
}

export default function SectionBookmarks() {
  const { locale, t } = useLocale();
  const english = locale === "en";
  const home = useMatch("/");
  const [homeOpen, setHomeOpen] = useState(false);
  const [sectionOpen, setSectionOpen] = useState(true);
  const open = home ? homeOpen : sectionOpen;
  const setOpen = home ? setHomeOpen : setSectionOpen;
  const showcase = useMatch("/showcase/*");
  const early = useMatch("/early/*");
  const endgame = useMatch("/endgame/*");
  const [query, setQuery] = useState("");
  const entries = [
    ["/", english ? "Home" : "首頁"], ["/showcase", english ? "Season Recap" : "賽季回顧"],
    ["/endgame/crafting", t.crafting], ["/early", t.early], ["/endgame/waystones", t.endgame],
    ...early ? [["/early/chapters", t.earlyChapters], ["/early/tips", t.earlyTips], ["/early/vendor", t.earlyVendor], ["/early/gear", t.earlyGear]] : [],
    ...endgame ? [["/endgame/waystones", t.endgameWaystones], ["/endgame/tablets", t.endgameTablets]] : [],
  ];
  if (showcase) return null;
  const matches = entries.filter(([, label]) => label.toLowerCase().includes(query.trim().toLowerCase()));
  return <aside className="section-bookmarks" data-open={open}>
    <button type="button" className="ledger-bookmarks-toggle" aria-label={english ? "Bookmarks" : "書籤"} aria-expanded={open} aria-controls="section-bookmark-links" onClick={() => setOpen(value => !value)}>
      <span className="ledger-bookmark-arrow" aria-hidden="true" />
    </button>
    <nav id="section-bookmark-links" className="ledger-bookmarks" aria-label={english ? "Bookmarks" : "書籤"} hidden={!open}>
      <div className="ledger-bookmark-title">{english ? "Bookmarks" : "書籤"}</div>
      <div className="section-bookmark-group">
        <input type="search" aria-label={english ? "Search bookmarks" : "搜尋書籤"} placeholder="Search" className="bookmark-search" value={query} onChange={event => setQuery(event.target.value)} />
        {matches.map(([to, label]) => <NavLink className="ledger-bookmark" end key={to + label} to={to}>{label}</NavLink>)}
        {!matches.length && <p>{english ? "No matching bookmark." : "找不到符合的書籤。"}</p>}
      </div>
    </nav>
  </aside>;
}

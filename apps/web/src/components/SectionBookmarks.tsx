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
  const seasons = [...availableSeasons].sort((a, b) => Number(b.version) - Number(a.version)).filter(({ snapshot, version }) =>
    [snapshot.leagueEn, snapshot.leagueZh, snapshot.titleEn, snapshot.titleZh, version]
      .join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="section-bookmark-group">
    <label>{english ? "Find a season" : "搜尋賽季"}
      <input type="search" value={query} onChange={event => setQuery(event.target.value)} />
    </label>
    {seasons.map(({ id, snapshot, version }) =>
      <div key={id}>
        <Link className="ledger-bookmark" aria-expanded={activeId ? id === activeId : undefined}
          to={seasonHref("/showcase/memorial", id) + "#season-update"} state={{ seasonEntry: true }}>
        {snapshot.leagueEn || snapshot.titleEn} · {version}
      </Link>
        {id === activeId && children}
      </div>)}
    {!seasons.length && <p>{english ? "No matching season." : "找不到符合的賽季。"}</p>}
  </div>;
}

export default function SectionBookmarks() {
  const { locale, t } = useLocale();
  const english = locale === "en";
  const [open, setOpen] = useState(true);
  const archive = useMatch("/showcase/:section/*");
  const early = useMatch("/early/*");
  const endgame = useMatch("/endgame/*");
  const showcase = useMatch("/showcase");
  const [query, setQuery] = useState("");
  const entries = [
    ["/", english ? "Home" : "首頁"], ["/showcase", english ? "Season Recap" : "賽季回顧"],
    ["/endgame/crafting", t.crafting], ["/early", t.early], ["/endgame/waystones", t.endgame],
    ...early ? [["/early/chapters", t.earlyChapters], ["/early/tips", t.earlyTips], ["/early/vendor", t.earlyVendor], ["/early/gear", t.earlyGear]] : [],
    ...endgame ? [["/endgame/waystones", t.endgameWaystones], ["/endgame/tablets", t.endgameTablets]] : [],
  ];
  if (archive) return null;
  const matches = entries.filter(([, label]) => label.toLowerCase().includes(query.trim().toLowerCase()));
  return <aside className="section-bookmarks" data-open={open}>
    <button type="button" className="ledger-bookmarks-toggle" aria-label={english ? "Bookmarks" : "書籤"} aria-expanded={open} aria-controls="section-bookmark-links" onClick={() => setOpen(value => !value)}>
      <span className="ledger-bookmark-arrow" aria-hidden="true" />
    </button>
    <nav id="section-bookmark-links" className="ledger-bookmarks" aria-label={english ? "Bookmarks" : "書籤"} hidden={!open}>
      <div className="ledger-bookmark-title">{english ? "Bookmarks" : "書籤"}</div>
      <div className="section-bookmark-group">
        <label>{english ? "Search bookmarks" : "搜尋書籤"}<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
        {matches.map(([to, label]) => <NavLink className="ledger-bookmark" end key={to + label} to={to}>{label}</NavLink>)}
        {!matches.length && <p>{english ? "No matching bookmark." : "找不到符合的書籤。"}</p>}
      </div>
      {showcase && <SeasonBookmarkSearch />}
    </nav>
  </aside>;
}

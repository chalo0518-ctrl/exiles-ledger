import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation, useMatch, useSearchParams } from "react-router-dom";
import { useLocale } from "../i18n.tsx";
import { SHOWCASE_SEASONS, seasonHref, type ShowcaseSeason } from "../pages/showcaseSeasons.ts";
import "./SectionBookmarks.css";

export function SeasonBookmarkSearch({ availableSeasons = SHOWCASE_SEASONS, activeId, query, children }: {
  availableSeasons?: readonly ShowcaseSeason[];
  activeId?: string;
  query: string;
  children?: ReactNode;
}) {
  const { locale } = useLocale();
  const english = locale === "en";
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  useEffect(() => {
    if (!activeId) return;
    setExpanded(previous => previous[activeId] === undefined
      ? { ...previous, [activeId]: true }
      : previous);
  }, [activeId]);
  const seasons = [...availableSeasons].sort((a, b) => Number(b.version) - Number(a.version)).filter(({ snapshot, version }) =>
    [snapshot.leagueEn, snapshot.leagueZh, snapshot.titleEn, snapshot.titleZh, version]
      .join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="section-bookmark-group">
    {seasons.map(({ id, version }) => {
      const isOpen = expanded[id] ?? (id === activeId);
      const memorialPath = seasonHref("/showcase/memorial", id);
      return <div key={id}>
        <button type="button" className="ledger-bookmark" aria-expanded={isOpen}
          style={{ width: "100%", textAlign: "start" }}
          onClick={() => setExpanded(previous => ({ ...previous, [id]: !isOpen }))}>
          <span aria-hidden="true">{isOpen ? "▾" : "▸"}</span>{" "}
          {version}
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
  const [compact, setCompact] = useState(() => window.matchMedia?.("(width < 1440px)").matches ?? false);
  const [phone, setPhone] = useState(() => window.matchMedia?.("(max-width: 768px)").matches ?? false);
  const [pinned, setPinned] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [menuSlot, setMenuSlot] = useState<Element | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const open = compact ? drawer : pinned;
  const setOpen = compact ? setDrawer : setPinned;
  const [groups, setGroups] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");
  const location = useLocation();
  useEffect(() => {
    const media = window.matchMedia?.("(width < 1440px)");
    const phoneMedia = window.matchMedia?.("(max-width: 768px)");
    if (!media && !phoneMedia) return;
    const sync = () => {
      if (media) setCompact(media.matches);
      if (phoneMedia) setPhone(phoneMedia.matches);
      setDrawer(false);
    };
    media?.addEventListener("change", sync);
    phoneMedia?.addEventListener("change", sync);
    return () => {
      media?.removeEventListener("change", sync);
      phoneMedia?.removeEventListener("change", sync);
    };
  }, []);

  useLayoutEffect(() => {
    setMenuSlot(document.querySelector(".ledger-header-menu-slot"));
  }, []);

  useEffect(() => {
    setDrawer(false);
  }, [location.key]);

  useEffect(() => {
    if (!drawer) return;
    const button = toggle.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    button?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previous;
      button?.focus({ preventScroll: true });
    };
  }, [drawer]);

  const [params] = useSearchParams();
  const showcase = useMatch("/showcase/*");
  const memorial = useMatch("/showcase/memorial/*");
  const recommended = useMatch("/showcase/recommended/*");
  const crafting = useMatch("/endgame/crafting/*");
  const campaign = useMatch("/early/*");
  const endgame = useMatch("/endgame/*");
  const activeGroup = showcase ? "showcase" : crafting ? "crafting" : campaign ? "campaign" : endgame ? "endgame" : "";
  const activeId = memorial || recommended
    ? (SHOWCASE_SEASONS.find(season => season.id === params.get("season")) ?? SHOWCASE_SEASONS[0]).id
    : undefined;
  const update = Boolean(memorial && location.hash === "#season-update");
  const memorialPath = seasonHref("/showcase/memorial", activeId);
  const search = query.trim().toLowerCase();
  const homeLabel = english ? "Home" : "首頁";
  const seasonLabel = english ? "Season Recap" : "賽季回顧";
  const labels = english
    ? { update: "Season update", memorial: "Season Memorial", recommended: "Build Recommendations" }
    : { update: "版本更新", memorial: "賽季紀念", recommended: "構築推薦" };
  useEffect(() => {
    if (!activeGroup) return;
    setGroups(previous => previous[activeGroup] === undefined
      ? { ...previous, [activeGroup]: true }
      : previous);
  }, [activeGroup]);

  const sections = [
    { id: "showcase", label: seasonLabel, links: [] },
    { id: "crafting", label: t.crafting, links: [["/endgame/crafting", t.crafting]] },
    { id: "campaign", label: t.early, links: [["/early/chapters", t.earlyChapters], ["/early/tips", t.earlyTips], ["/early/vendor", t.earlyVendor], ["/early/gear", t.earlyGear]] },
    { id: "endgame", label: t.endgame, links: [["/endgame/waystones", t.endgameWaystones], ["/endgame/tablets", t.endgameTablets]] },
  ];
  const matches = (label: string) => label.toLowerCase().includes(search);
  const showHome = matches(homeLabel);
  const visibleSections = sections.flatMap(({ id, label, links }) => {
    const groupMatches = matches(label);
    if (id === "showcase") {
      const seasonMatches = SHOWCASE_SEASONS.some(season => [
        season.version, season.snapshot.leagueEn, season.snapshot.leagueZh, season.snapshot.titleEn, season.snapshot.titleZh,
      ].some(name => name && matches(name)));
      return groupMatches || seasonMatches ? [{ id, label, links, seasonQuery: groupMatches ? "" : search }] : [];
    }
    const matchingLinks = groupMatches ? links : links.filter(([, title]) => matches(title));
    return matchingLinks.length ? [{ id, label, links: matchingLinks, seasonQuery: "" }] : [];
  });

  return <aside className="section-bookmarks" data-open={open} data-phone={phone}
    onKeyDown={event => {
      if (!drawer) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setDrawer(false);
      }
      if (event.key === "Tab") {
        const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button,input,a[href]"))
          .filter(item => item.getClientRects().length);
        const first = items[0], last = items[items.length - 1];
        if (first && last && event.target === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    }}>
    {drawer && <div className="bookmark-curtain" aria-hidden="true" onClick={() => setDrawer(false)} />}
    {menuSlot && createPortal(
      <button type="button" className="ledger-header-menu"
        aria-label={open ? t.menuClose : t.menuOpen}
        aria-expanded={open} aria-controls="section-bookmark-links"
        onClick={() => setOpen(value => !value)}>
        <span className="ledger-header-menu-bars" aria-hidden="true" />
      </button>,
      menuSlot,
    )}
    <button type="button" ref={toggle} className="ledger-bookmarks-toggle"
      aria-label={english ? (open ? "Hide bookmarks" : "Show bookmarks") : (open ? "收合書籤" : "展開書籤")}
      aria-expanded={open} aria-controls="section-bookmark-links" onClick={() => setOpen(value => !value)}>
      <span className="ledger-bookmark-arrow" aria-hidden="true" />
    </button>
    <nav id="section-bookmark-links" className="ledger-bookmarks"
      aria-label={showcase ? (english ? "Season bookmarks" : "賽季書籤") : (english ? "Bookmarks" : "書籤")}
      hidden={!open}>
      <div className="ledger-bookmark-title">{english ? "Bookmarks" : "書籤"}</div>
      <div className="section-bookmark-group">
        <input type="search" aria-label={showcase ? (english ? "Search seasons" : "搜尋賽季") : (english ? "Search bookmarks" : "搜尋書籤")}
          placeholder="Search" className="bookmark-search" value={query} onChange={event => setQuery(event.target.value)} />
        {showHome && <NavLink className="ledger-bookmark" end to="/">{homeLabel}</NavLink>}
        {visibleSections.map(({ id, label, links, seasonQuery }) => {
          const expanded = Boolean(search) || (groups[id] ?? id === activeGroup);
          return <div key={id} className="home-bookmark-folder">
            <button type="button" className="ledger-bookmark bookmark-folder-toggle" aria-expanded={expanded}
              onClick={() => setGroups(previous => ({ ...previous, [id]: !expanded }))}>
              <span aria-hidden="true">{expanded ? "▾" : "▸"}</span>{" "}{label}
            </button>
            <div className="ledger-bookmark-sections home-bookmark-scroll" hidden={!expanded}>
              {id === "showcase" ? (
                <SeasonBookmarkSearch activeId={activeId} query={seasonQuery}>
                  <div className="ledger-bookmark-sections">
                    <Link className="ledger-bookmark ledger-bookmark-update" to={memorialPath + "#season-update"}
                      state={{ seasonEntry: true }} aria-current={update ? "location" : undefined}>{labels.update}</Link>
                    <div role="tablist" aria-label={t.showcaseTabsAria}>
                      <ShowcaseTab id="showcase-tab-memorial" to={memorialPath + "#season-build"} selected={Boolean(memorial) && !update} label={labels.memorial} />
                      <ShowcaseTab id="showcase-tab-recommended" to={seasonHref("/showcase/recommended", activeId) + "#season-build"} selected={Boolean(recommended)} label={labels.recommended} />
                    </div>
                  </div>
                </SeasonBookmarkSearch>
              ) : links.map(([to, title]) => <NavLink className="ledger-bookmark" key={to} end to={to}>{title}</NavLink>)}
            </div>
          </div>;
        })}
        {!showHome && !visibleSections.length && <p>{english ? "No matching bookmark." : "找不到符合的書籤。"}</p>}
      </div>
    </nav>
  </aside>;
}

function ShowcaseTab({
  id,
  to,
  selected,
  label,
}: {
  id: string;
  to: string;
  selected: boolean;
  label: string;
}) {
  return (
    <Link
      id={id}
      to={to}
      role="tab"
      aria-selected={selected}
      aria-current={selected ? "page" : undefined}
      className="ledger-bookmark"
    >
      {label}
    </Link>
  );
}

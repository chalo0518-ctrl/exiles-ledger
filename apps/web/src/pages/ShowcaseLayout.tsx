import "./ShowcasePicker.css";
import { SeasonBookmarkSearch } from "../components/SectionBookmarks.tsx";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Link, Outlet, useLocation, useMatch, useSearchParams } from "react-router-dom";
import { type BdShowcase } from "@poe2-regex/data";
import { useLocale } from "../i18n.tsx";
import { SHOWCASE_SEASONS, seasonHref, type ShowcaseSeason } from "./showcaseSeasons.ts";
import { ShowcaseProvider } from "./showcaseState.tsx";

export default function ShowcaseLayout({ snapshot: override, seasonPreviewUrl }: {
  snapshot?: BdShowcase;
  seasonPreviewUrl?: string;
}) {
  const { locale, t } = useLocale();
  const [bookmarksOpen, setBookmarksOpen] = useState(true);
  const [bookmarkWidth, setBookmarkWidth] = useState<number>();
  const posterDialog = useRef<HTMLDialogElement>(null);
  const location = useLocation();
  useLayoutEffect(() => {
    if (location.state?.bookmark) return;
    if (location.pathname.replace(/\/$/, "") === "/showcase" || location.state?.seasonEntry) {
      window.scrollTo(0, 0);
      return;
    }
  }, [location.pathname, location.state, location.hash, location.key]);
  const [params] = useSearchParams();
  const memorial = useMatch({ path: "/showcase/memorial", end: false });
  const recommended = useMatch({ path: "/showcase/recommended", end: false });
  const memorialOverview = useMatch("/showcase/memorial");
  const recommendedOverview = useMatch("/showcase/recommended");
  const archiveOverview = memorialOverview || recommendedOverview;
  const english = locale === "en";
  const inArchive = Boolean(memorial || recommended);
  const seasons: readonly ShowcaseSeason[] = override
    ? [{ id: "runes-of-aldur", version: SHOWCASE_SEASONS[0].version, snapshot: override, updateImage: seasonPreviewUrl }]
    : SHOWCASE_SEASONS;
  const requested = params.get("season");
  const selectedSeason = seasons.find((entry) => entry.id === requested) ?? seasons[0];
  const active = selectedSeason ?? seasons[0];
  const { snapshot, updateImage } = active;
  const showUpdate = Boolean(archiveOverview && location.hash === "#season-update");
  const resizeBookmarks = (width: number) => {
    setBookmarkWidth(Math.max(180, Math.min(width, 480, window.innerWidth * 0.42)));
  };
  const seasonName = (item: BdShowcase) => {
    const name = (english ? item.leagueEn : item.leagueZh) || item.leagueEn || item.titleEn;
    return name.replace(/\s*聯盟\s*$/u, "");
  };
  const archivePath = (path: string) => seasonHref(path, active.id);
  const updatePath = archivePath("/showcase/memorial") + "#season-update";
  const posterLabel = english ? `${seasonName(snapshot)} update overview` : `${seasonName(snapshot)} 更新總覽`;

  return (
      <main className="ledger-page ledger-season ledger-ruins" data-in-archive={inArchive}>
        <div className="ledger-content ledger-season-layout" data-bookmarks-open={bookmarksOpen}
          style={bookmarkWidth === undefined ? undefined : { "--bookmarks-width": `${bookmarkWidth}px` } as CSSProperties}>
          <button type="button" className="ledger-bookmarks-toggle" aria-expanded={bookmarksOpen}
            aria-controls="season-bookmarks" onClick={() => setBookmarksOpen((open) => !open)}>
            <span className="ledger-bookmark-arrow" aria-hidden="true" />
            <span className="sr-only">{english ? (bookmarksOpen ? "Hide bookmarks" : "Show bookmarks") : (bookmarksOpen ? "收合書籤" : "展開書籤")}</span>
          </button>
          <nav id="season-bookmarks" hidden={!bookmarksOpen} className="ledger-bookmarks" aria-label={english ? "Season bookmarks" : "賽季書籤"}>
            <div className="ledger-bookmark-title">
              <span>{english ? "Bookmarks" : "書籤"}</span>
            </div>
            <SeasonBookmarkSearch availableSeasons={seasons} activeId={inArchive ? active.id : undefined}>
              <div className="ledger-bookmark-sections">
                <Link className="ledger-bookmark ledger-bookmark-update" aria-current={location.hash === "#season-update" ? "location" : undefined} to={updatePath}>
                  {english ? "Season update" : "版本更新"}
                </Link>
                <div role="tablist" aria-label={t.showcaseTabsAria}>
                  <ShowcaseTab id="showcase-tab-memorial" to={archivePath("/showcase/memorial") + "#season-build"} selected={Boolean(memorial) && location.hash !== "#season-update"} label={english ? "Season Memorial" : "賽季紀念"} />
                  <ShowcaseTab id="showcase-tab-recommended" to={archivePath("/showcase/recommended") + "#season-build"} selected={Boolean(recommended)} label={english ? "Build Recommendations" : "構築推薦"} />
                </div>
              </div>
            </SeasonBookmarkSearch>
            <div className="ledger-bookmark-resize" role="separator" tabIndex={0}
              aria-label={english ? "Resize bookmarks" : "調整書籤寬度"} aria-orientation="vertical"
              aria-valuemin={180} aria-valuemax={480} aria-valuenow={bookmarkWidth ?? 256}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                const panel = event.currentTarget.parentElement;
                if (panel) resizeBookmarks(event.clientX - panel.getBoundingClientRect().left);
              }}
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                event.preventDefault();
                resizeBookmarks((bookmarkWidth ?? event.currentTarget.closest("nav")?.clientWidth ?? 256) + (event.key === "ArrowRight" ? 16 : -16));
              }}
            />
          </nav>
          <div className="ledger-season-main">
          {showUpdate && (
            <section id="season-update-panel" aria-label={posterLabel}>
              {updateImage ? (
                <figure className="ledger-season-poster">
                  <button type="button" className="ledger-poster-open" aria-label={english ? "Enlarge season poster" : "放大賽季更新圖"}
                    onClick={() => posterDialog.current?.showModal()}>
                    <img src={updateImage} alt={posterLabel} decoding="async" />
                  </button>
                  <dialog ref={posterDialog} className="ledger-poster-dialog" aria-label={posterLabel}>
                    <form method="dialog"><button autoFocus>{english ? "Close poster" : "關閉大圖"}</button></form>
                    <img src={updateImage} alt={posterLabel} />
                  </dialog>
                </figure>
              ) : <p>{english ? "Season poster unavailable." : "本季更新圖尚未提供。"}</p>}
              {active.id === "release-1-0" && (
                <div className="mt-4 space-y-2">
                  <h2 className="text-xl text-gold">{english ? "Release highlights" : "發表重點"}</h2>
                  <p>{english ? "Acts 5 and 6, Shadow and Duelist, four new ascendancies, and the Conquerors of Wraeclast league." : "第五、六章，暗影刺客與決鬥者，四個新昇華，以及 Conquerors of Wraeclast 聯盟。"}</p>
                  <p>{english ? "New endgame storyline, 25+ endgame maps, 60 active skills, a reworked passive tree, and 110+ new or reworked uniques." : "新增終局劇情與 25 張以上終局地圖、60 個主動技能、重製天賦樹，以及 110 件以上新增或重製的傳奇裝備。"}</p>
                  <a className="text-gold underline" href="https://pathofexile2.com/fullrelease">{english ? "Official release announcement" : "官方發表頁"}</a>
                </div>
              )}
            </section>
          )}
          {!inArchive && (
            <section className="ledger-season-select" aria-label={english ? "Choose a season" : "選擇賽季"}>
              <h1 className="sr-only">{english ? "Choose a season" : "選擇賽季"}</h1>
              <div className="module-home">
                {[...seasons].sort((a, b) => Number(b.version) - Number(a.version)).map(entry => {
                  const art = entry.updateImage;
                  return <Link key={entry.id} to={seasonHref("/showcase/memorial", entry.id) + "#season-update"}
                    state={{ seasonEntry: true }} className="module-home-card ledger-season-card" data-art="canvas"
                    style={{ "--module-art": "url(" + art + ")" } as CSSProperties}>
                    <div className="ledger-season-copy">
                      <h2>
                        <span style={{ fontVariantCaps: "small-caps", textTransform: "none" }}>
                          {entry.id === "runes-of-aldur" ? "Runes of Aldur" : seasonName(entry.snapshot)}
                        </span>
                        <span className="ledger-season-version">{entry.version}</span>
                      </h2>
                      <span className="ledger-season-enter">{english ? "Open season recap" : "進入賽季回顧"}</span>
                    </div>
                  </Link>;
                })}
              </div>
            </section>
          )}
          {inArchive && !showUpdate ? (
            <>
              <div className="ledger-archive" id="season-build-panel" role="tabpanel" aria-labelledby={recommended ? "showcase-tab-recommended" : "showcase-tab-memorial"}>
                {active.snapshot.memorial === null ? <p>{english ? "No build has been recorded for this season yet." : "本賽季尚未記錄構築。"}</p> : <ShowcaseProvider key={active.id} snapshot={snapshot} storageKey={"exiles-ledger:recommendations:" + active.id + (override ? ":" + override.id : "")}><Outlet /></ShowcaseProvider>}
              </div>
            </>
          ) : null}
          </div>
        </div>
      </main>

  );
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

import { useLayoutEffect } from "react";
import { useOutletContext } from "react-router-dom";
import MemorialTreeView from "../components/MemorialTreeView.tsx";
import CharacterStats from "../components/CharacterStats.tsx";
import PaperDoll from "../components/PaperDoll.tsx";
import { useLocale } from "../i18n.tsx";
import { useShowcase } from "./showcaseState.tsx";

export function SessionNote() {
  const { t } = useLocale();
  return (
    <p className="mb-4 max-w-2xl text-sm text-muted">
      {t.showcaseSessionBefore}
      <span>{t.showcaseSessionStrong}</span>
      {t.showcaseSessionAfter}
    </p>
  );
}

export default function ShowcaseBoard({ mode }: { mode: "memorial" | "recommended" }) {
  const { locale, t } = useLocale();
  const { snapshot, memorialScroll } = useShowcase();
  const treeImage = useOutletContext<string | undefined>();
  useLayoutEffect(() => {
    if (mode !== "memorial" || memorialScroll.current == null) return;
    window.scrollTo(0, memorialScroll.current);
    memorialScroll.current = null;
  }, [mode, memorialScroll]);
  const identity = snapshot.level
    ? locale === "en"
      ? `Level ${snapshot.level} ${snapshot.classEn ?? ""} · ${snapshot.leagueEn ?? ""}`
      : `${snapshot.level} 級 ${snapshot.classZh ?? ""} · ${snapshot.leagueZh ?? ""}`
    : "";
  const character = locale === "en" ? snapshot.titleEn : snapshot.titleZh;
  const english = locale === "en";
  const treeTitle = english ? "Passive skill tree" : "天賦樹";
  const emptyMemorial = mode === "memorial" && snapshot.memorial === null;
  return (
    <div>
      <h2 className="ledger-character">{character}</h2>
      {identity ? <p className="mb-2 text-sm text-muted">{identity}</p> : null}
      {mode === "recommended" ? (
        <SessionNote />
      ) : !emptyMemorial && (
        <p className="mb-4 max-w-2xl text-sm text-muted">{t.showcaseMemorialLead}</p>
      )}
      {mode === "memorial" ? (
        <div className={emptyMemorial ? "memorial-layout memorial-layout--empty" : "memorial-layout memorial-layout--columns"}>
          <section className="memorial-equipment" aria-label={locale === "en" ? "Equipment" : "裝備欄"}>
            <PaperDoll mode={mode} />
          </section>
          {!emptyMemorial && <CharacterStats />}
        </div>
      ) : <div className="memorial-layout"><PaperDoll mode={mode} /></div>}
      {mode === "memorial" && <div className="memorial-tree-grid memorial-tree-grid--merged">
        {treeImage ? (
          <section className="memorial-tree" aria-label={treeTitle}>
            <h3>{treeTitle} · {english ? "Master at Arms" : "武器大師"}</h3>
            <a className="memorial-tree-image" href={treeImage} target="_blank" rel="noreferrer"
              aria-label={english ? "Open the full-size 1.0 passive tree in a new tab" : "在新分頁開啟 1.0 天賦樹大圖"}>
              <img src={treeImage} width={3200} height={3200} loading="lazy" decoding="async"
                alt={english ? "1.0 passive skill tree with Master at Arms at the center" : "以武器大師為中心的 1.0 天賦樹"} />
            </a>
          </section>
        ) : <MemorialTreeView title={treeTitle} tree={snapshot.passiveTree} showOverview={snapshot.id === "ruoa-cetacea"} />}
      </div>}
    </div>
  );
}

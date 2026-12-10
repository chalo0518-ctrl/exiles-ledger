import SectionBookmarks from "./SectionBookmarks.tsx";
import { useEffect, useState } from "react";
import ledgerBrandMark from "../assets/ledger-brand-mark.png";
import { Link, Outlet, useLocation } from "react-router-dom";

import { MESSAGES, useLocale } from "../i18n.tsx";
import { PREVIEW_SUFFIX, isPreviewBase, withPreviewMark } from "../siteBrand.ts";
import { SetHomeCatalog } from "./homeCatalog.ts";
import "./TopNav.css";

export default function AppLayout({
  baseUrl = import.meta.env.BASE_URL,
}: {
  baseUrl?: string;
} = {}) {
  const { pathname } = useLocation();
  const { locale, t } = useLocale();
  const [homeCatalog, setHomeCatalog] = useState(false);
  const visibleBrand = withPreviewMark(
    `${MESSAGES["zh-Hant"].brand} \u00b7 ${MESSAGES.en.brand}`,
    baseUrl,
  );
  const previewSite = isPreviewBase(baseUrl);
  const onHome = pathname === "/";
  const onShowcase = pathname.startsWith("/showcase");
  const onCrafting = pathname.startsWith("/endgame/crafting");
  const onEarly = pathname.startsWith("/early");
  const onEndgame = pathname.startsWith("/endgame") && !onCrafting;

  useEffect(() => {
    document.title = visibleBrand;
  }, [pathname, visibleBrand]);

  const modules = [
    { to: "/", label: locale === "en" ? "Home" : "首頁", on: onHome },
    { to: "/showcase", label: t.showcaseNav, on: onShowcase },
    { to: "/endgame/crafting", label: t.crafting, on: onCrafting },
    { to: "/early", label: t.early, on: onEarly },
    { to: "/endgame/waystones", label: t.endgame, on: onEndgame },
  ];

  return (
    <SetHomeCatalog.Provider value={setHomeCatalog}>
      <div className="ledger-app min-h-svh">
        <header className="ledger-masthead">
          <div className="ledger-nav">
            <Link to="/" className="ledger-brand">
              <img
                className="ledger-brand-logo"
                src={ledgerBrandMark}
                alt=""
              />
              <span>
                <span lang="zh-Hant">{MESSAGES["zh-Hant"].brand}</span>
                {" · "}
                <span lang="en">{MESSAGES.en.brand}</span>
                {previewSite ? (
                  <>
                    {" · "}
                    <span className="ledger-brand-preview" lang="zh-Hant">{PREVIEW_SUFFIX}</span>
                  </>
                ) : null}
              </span>
            </Link>
            <nav className="ledger-module-links" aria-label={t.navAria}>
              {modules.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={item.on ? "page" : undefined}
                  className={item.on ? "is-active" : undefined}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <div className="section-layout">
          {homeCatalog ? null : <SectionBookmarks />}
          <div className="min-w-0 flex-1"><Outlet /></div>
        </div>
      </div>
    </SetHomeCatalog.Provider>
  );
}

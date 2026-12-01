import { useEffect } from "react";
import ledgerBrandMark from "../assets/ledger-brand-mark.png";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";

import { MESSAGES, useLocale } from "../i18n.tsx";
import { PREVIEW_SUFFIX, isStandingPreviewBase, withPreviewMark } from "../siteBrand.ts";

export default function AppLayout({
  baseUrl = import.meta.env.BASE_URL,
}: {
  baseUrl?: string;
} = {}) {
  const { locale, t } = useLocale();
  const { pathname } = useLocation();
  const endgameActive = /^\/endgame(?:\/(?:waystones|tablets))?\/?$/.test(pathname);
  const english = locale === "en";
  const visibleBrand = withPreviewMark(
    `${MESSAGES["zh-Hant"].brand} \u00b7 ${MESSAGES.en.brand}`,
    baseUrl,
  );
  const standingPreview = isStandingPreviewBase(baseUrl);

  useEffect(() => {
    document.title = visibleBrand;
  }, [pathname, visibleBrand]);

  return (
    <div className="ledger-app min-h-svh">
      <header className="ledger-masthead">
        <div className="ledger-nav">
          <Link to="/showcase" className="ledger-brand">
            <img
              className="ledger-brand-logo"
              src={ledgerBrandMark}
              alt=""
            />
            <span>
              <span lang="zh-Hant">{MESSAGES["zh-Hant"].brand}</span>
              {" · "}
              <span lang="en">{MESSAGES.en.brand}</span>
              {standingPreview ? (
                <>
                  {" · "}
                  <span className="ledger-brand-preview" lang="zh-Hant">{PREVIEW_SUFFIX}</span>
                </>
              ) : null}
            </span>
          </Link>
          <nav className="ledger-module-nav" aria-label={english ? "Main sections" : "主要板塊"}>
            <NavLink to="/showcase">{english ? "Season Recap" : "賽季回顧"}</NavLink>
            <NavLink to="/early">{t.early}</NavLink>
            <Link to="/endgame/waystones" aria-current={endgameActive ? "page" : undefined}>{t.endgame}</Link>
            <NavLink to="/endgame/crafting">{english ? "Crafting" : "裝備製作"}</NavLink>
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  );
}

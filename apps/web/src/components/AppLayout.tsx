import SectionBookmarks from "./SectionBookmarks.tsx";
import { useEffect } from "react";
import ledgerBrandMark from "../assets/ledger-brand-mark.png";
import { Link, Outlet, useLocation } from "react-router-dom";

import { MESSAGES, useLocale } from "../i18n.tsx";
import { PREVIEW_SUFFIX, isPreviewBase, withPreviewMark } from "../siteBrand.ts";

export default function AppLayout({
  baseUrl = import.meta.env.BASE_URL,
}: {
  baseUrl?: string;
} = {}) {
  const { locale, setLocale } = useLocale();
  const { pathname } = useLocation();
  const visibleBrand = withPreviewMark(
    `${MESSAGES["zh-Hant"].brand} \u00b7 ${MESSAGES.en.brand}`,
    baseUrl,
  );
  const previewSite = isPreviewBase(baseUrl);

  useEffect(() => {
    document.title = visibleBrand;
  }, [pathname, visibleBrand]);

  return (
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
          <button type="button" className="ledger-language"
            onClick={() => setLocale(locale === "en" ? "zh-Hant" : "en")}>
            {locale === "en" ? "繁體中文" : "English"}
          </button>
        </div>
      </header>
      <div className="section-layout"><SectionBookmarks /><div className="min-w-0 flex-1"><Outlet /></div></div>
    </div>
  );
}

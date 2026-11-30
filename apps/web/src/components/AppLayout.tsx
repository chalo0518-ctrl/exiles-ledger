import ledgerBrandMark from "../assets/ledger-brand-mark.png";
import { Link, Outlet } from "react-router-dom";

import { ModuleBookmarks } from "../pages/ModuleHome.tsx";
import { MESSAGES } from "../i18n.tsx";

export default function AppLayout() {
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
            </span>
          </Link>
        </div>
      </header>
      <div className="module-site">
        <ModuleBookmarks />
        <div className="module-site-main"><Outlet /></div>
      </div>
    </div>
  );
}

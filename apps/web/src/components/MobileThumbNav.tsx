import { Link, useLocation } from "react-router-dom";
import { useLocale } from "../i18n.tsx";

const ITEMS = [
  { to: "/", end: true, label: "homeNav" as const },
  { to: "/early", label: "early" as const },
  { to: "/endgame/crafting", label: "crafting" as const },
  { to: "/endgame", label: "endgame" as const },
  { to: "/showcase", label: "showcaseNav" as const },
];

export function isThumbNavActive(to: string, pathname: string, end = false) {
  if (to === "/endgame") {
    return pathname === "/endgame" || (pathname.startsWith("/endgame/") && !pathname.startsWith("/endgame/crafting"));
  }
  if (end) return pathname === to;
  return pathname === to || pathname.startsWith(`${to}/`);
}

export default function MobileThumbNav() {
  const { t } = useLocale();
  const { pathname } = useLocation();
  return (
    <nav className="mobile-thumb-nav" aria-label={t.navAria}>
      {ITEMS.map((item) => {
        const active = isThumbNavActive(item.to, pathname, item.end);
        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={active ? "page" : undefined}
            className={active ? "is-active" : undefined}
          >
            {t[item.label]}
          </Link>
        );
      })}
    </nav>
  );
}

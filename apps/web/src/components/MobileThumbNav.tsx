import { NavLink } from "react-router-dom";
import { useLocale } from "../i18n.tsx";

const ITEMS = [
  { to: "/", end: true, label: "homeNav" as const },
  { to: "/early", label: "early" as const },
  { to: "/endgame/crafting", label: "crafting" as const },
  { to: "/endgame", label: "endgame" as const },
  { to: "/showcase", label: "showcaseNav" as const },
];

export default function MobileThumbNav() {
  const { t } = useLocale();
  return (
    <nav className="mobile-thumb-nav" aria-label={t.navAria}>
      {ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) => (isActive ? "is-active" : undefined)}
        >
          {t[item.label]}
        </NavLink>
      ))}
    </nav>
  );
}

import { type CSSProperties } from "react";
import { NavLink } from "react-router-dom";
import { useLocale } from "../i18n.tsx";
import "./ModuleHome.css";

const illustrations = import.meta.glob<string>("../assets/home-game-art/*/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});

const modules = [
  {
    path: "/showcase", zh: "賽季回顧", en: "Season Recap", theme: "recap",
    icons: ["assassin", "infiltrator", "knight"],
  },
  {
    path: "/endgame/crafting", zh: "裝備製作", en: "Crafting", theme: "crafting",
    icons: ["occult", "bow", "mace", "elemental", "spear", "crossbow", "quarterstaff", "primal"],
  },
  {
    path: "/early", zh: "開荒流程", en: "Campaign", theme: "campaign",
    icons: ["renlys-tools", "maraketh-medallion", "djinn-flask", "sacrificial-heart", "boat-charter", "verisium-ingot"],
  },
  {
    path: "/endgame/waystones", zh: "終局玩法", en: "Endgame", theme: "endgame",
    icons: ["ritual", "breach", "abyss", "expedition", "delirium", "incursion"],
  },
];

export default function HomePage() {
  const english = useLocale().locale === "en";
  return <main className="module-home" aria-label={english ? "Home" : "首頁"}>
    {modules.map(module => <section className="module-home-card ledger-season-card" data-art="canvas" key={module.path}>
      <div className="ledger-season-copy">
        <h2>{english ? module.en : module.zh}</h2>
        <NavLink className="ledger-season-enter" to={module.path}>{english ? "Open " + module.en : "進入" + module.zh}</NavLink>
      </div>
      <div
        className="module-home-art"
        data-theme={module.theme}
        style={{ "--icon-count": module.icons.length } as CSSProperties}
        aria-hidden="true"
      >
        {module.icons.map(icon => <span className="module-home-art-icon" key={icon}>
          <img
            src={illustrations[`../assets/home-game-art/${module.theme}/${icon}.webp`]}
            alt=""
            decoding="async"
            loading={module.theme === "recap" ? "eager" : "lazy"}
          />
        </span>)}
      </div>
    </section>)}
  </main>;
}

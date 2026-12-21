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
    summary: { zh: "版本更新與角色紀念", en: "Updates and builds" },
    icons: ["oracle", "gemling-legionnaire", "master-at-arms", "infiltrator", "spirit-walker", "smith-of-kitava"],
  },
  {
    path: "/endgame/crafting", zh: "裝備製作", en: "Crafting", theme: "crafting",
    summary: { zh: "通貨運用與裝備工藝", en: "Currency and crafting" },
    icons: ["exalted", "divine", "chaos", "vaal", "alchemy", "annulment"],
  },
  {
    path: "/early", zh: "開荒流程", en: "Campaign", theme: "campaign",
    summary: { zh: "章節路線與任務獎勵", en: "Routes and rewards" },
    icons: ["bow", "crossbow", "spear", "quarterstaff", "primal", "mace", "dagger", "sword", "flail", "axe"],
  },
  {
    path: "/endgame/waystones", zh: "終局玩法", en: "Endgame", theme: "endgame",
    summary: { zh: "換界石與異界機制", en: "Waystones and maps" },
    icons: ["ritual", "breach", "abyss", "expedition", "delirium", "incursion"],
  },
];

export default function HomePage() {
  const english = useLocale().locale === "en";
  return <main className="module-home" aria-label={english ? "Home" : "首頁"}>
    {modules.map(module => {
      const iconsPerRow = Math.ceil(module.icons.length / 2);
      const rows = Array.from({ length: Math.ceil(module.icons.length / iconsPerRow) }, (_, row) =>
        module.icons.slice(row * iconsPerRow, (row + 1) * iconsPerRow));
      return <section className="module-home-card ledger-season-card" data-art="canvas" key={module.path}>
        <div className="ledger-season-copy">
          <h2>{english ? module.en : module.zh}</h2>
          <p className="module-summary">{english ? module.summary.en : module.summary.zh}</p>
          <NavLink className="ledger-season-enter" to={module.path}>{english ? "Open " + module.en : "進入" + module.zh}</NavLink>
        </div>
        <div className="module-home-art" data-theme={module.theme} aria-hidden="true">
          <div className="module-home-art-gallery">
            {rows.map(row => <div className="module-home-art-row" key={row[0]}>
              {row.map(icon => <span className="module-home-art-icon" key={icon}>
                <img
                  src={illustrations[`../assets/home-game-art/${module.theme}/${icon}.webp`]}
                  alt=""
                  decoding="async"
                  loading={module.theme === "recap" ? "eager" : "lazy"}
                />
              </span>)}
            </div>)}
          </div>
        </div>
      </section>;
    })}
  </main>;
}

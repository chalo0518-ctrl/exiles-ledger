import { type CSSProperties } from "react";
import { NavLink } from "react-router-dom";
import { useLocale } from "../i18n.tsx";
import seasonArt from "../assets/home-recap.jpg";
import forgeArt from "../assets/home-crafting.jpg";
import campaignArt from "../assets/home-campaign.jpg";
import endgameArt from "../assets/home-endgame.jpg";
import "./ModuleHome.css";

const modules = [
  { path: "/showcase", zh: "賽季回顧", en: "Season Recap", art: seasonArt },
  { path: "/endgame/crafting", zh: "裝備製作", en: "Crafting", art: forgeArt },
  { path: "/early", zh: "開荒流程", en: "Campaign", art: campaignArt },
  { path: "/endgame/waystones", zh: "終局玩法", en: "Endgame", art: endgameArt },
];

export default function HomePage() {
  const english = useLocale().locale === "en";
  return <main className="module-home" aria-label={english ? "Home" : "首頁"}>
    {modules.map(module => <section className="module-home-card ledger-season-card" data-art="canvas" key={module.path} style={{ "--module-art": "url(" + module.art + ")" } as CSSProperties}>
      <div className="ledger-season-copy"><h2 className={module.path === "/showcase" ? "module-home-recap-title" : undefined}>{english ? module.en : module.zh}</h2>

      <NavLink className="ledger-season-enter" to={module.path}>{english ? "Open " + module.en : "進入" + module.zh}</NavLink></div>
    </section>)}
  </main>;
}

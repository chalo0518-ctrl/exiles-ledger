import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useLocale } from "../i18n.tsx";
import seasonArt from "../assets/aldur-scene-hd.webp";
import forgeArt from "../assets/ledger-forge.jpg";
import campaignArt from "../assets/ledger-ruins.jpg";
import endgameArt from "../assets/passive-atlas-0.webp";
import "./ModuleHome.css";

const modules = [
  { path: "/showcase", zh: "賽季回顧", en: "Season Recap", art: seasonArt, description: ["查看版本更新、紀念角色配置與推薦流派。", "Explore patch highlights, archived builds and build recommendations."] },
  { path: "/endgame/crafting", zh: "裝備製作", en: "Crafting", art: forgeArt, description: ["設定裝備部位和目標詞綴，查看製作建議及下一步。", "Choose an item slot and target modifiers to plan your next crafting step."] },
  { path: "/early", zh: "新手開荒", en: "Campaign", art: campaignArt, description: ["依章節查找任務、獎勵、地圖路線與商店裝備篩選。", "Find chapter objectives, rewards, map cues and vendor filters."] },
  { path: "/endgame/waystones", zh: "終局玩法", en: "Endgame", art: endgameArt, description: ["依階級與詞綴篩選換界石和碑牌，產生可複製的正則。", "Filter waystones and tablets by tier and modifiers, then copy your regex."] },
];

export function ModuleBookmarks() {
  const [open, setOpen] = useState(true);
  const english = useLocale().locale === "en";
  return <aside className="module-bookmarks" data-open={open}>
    <button type="button" aria-expanded={open} aria-controls="module-links" onClick={() => setOpen(!open)}>
      {open ? "◂" : "▸"} {english ? "Bookmarks" : "書籤"}
    </button>
    <nav id="module-links" aria-label={english ? "Bookmarks" : "書籤"} hidden={!open}>
      <NavLink to="/" end>{english ? "Home" : "首頁"}</NavLink>
      {modules.map(module => <NavLink key={module.path} to={module.path}>{english ? module.en : module.zh}</NavLink>)}
      <NavLink to="/endgame/tablets">{english ? "Tablets" : "碑牌"}</NavLink>
    </nav>
  </aside>;
}

export default function ModuleHome() {
  const english = useLocale().locale === "en";
  return <main className="module-home" aria-label={english ? "Home" : "首頁"}>
    {modules.map(module => <section className="module-home-card" key={module.path} style={{ backgroundImage: "linear-gradient(90deg,#080b0eef 0%,#080b0eb8 48%,#080b0e18 100%),url(" + module.art + ")" }}>
      <h2>{english ? module.en : module.zh}</h2>
      <p>{module.description[english ? 1 : 0]}</p>
      <NavLink className="ledger-tab" to={module.path}>{english ? "Open " + module.en : "進入" + module.zh}</NavLink>
    </section>)}
  </main>;
}

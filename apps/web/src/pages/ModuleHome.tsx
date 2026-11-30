import { useState, type CSSProperties } from "react";
import { NavLink, useMatch } from "react-router-dom";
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
  const [width, setWidth] = useState(270);
  const archive = useMatch({ path: "/showcase/:section", end: false });
  function resize(value: number) {
    setWidth(Math.max(180, Math.min(value, 480)));
  }
  if (archive) return null;
  const label = english ? "Bookmarks" : "書籤";
  return <aside className="module-bookmarks" data-open={open} style={{ "--module-bookmark-width": `${width}px` } as CSSProperties}>
    <button type="button" className="ledger-bookmarks-toggle" aria-expanded={open} aria-controls="module-links" onClick={() => setOpen(value => !value)}>
      <span className="ledger-bookmark-arrow" aria-hidden="true" />
      <span className="sr-only">{open ? (english ? "Hide bookmarks" : "收合書籤") : (english ? "Show bookmarks" : "展開書籤")}</span>
    </button>
    <nav id="module-links" className="ledger-bookmarks" aria-label={label} hidden={!open}>
      <div className="ledger-bookmark-title">{label}</div>
      <NavLink className="ledger-bookmark" to="/" end>{english ? "Home" : "首頁"}</NavLink>
      {modules.map(module => <NavLink className="ledger-bookmark" key={module.path} to={module.path}>{english ? module.en : module.zh}</NavLink>)}
      <div className="ledger-bookmark-resize" role="separator" tabIndex={0} aria-label={english ? "Resize bookmarks" : "調整書籤寬度"}
        aria-orientation="vertical" aria-valuemin={180} aria-valuemax={480} aria-valuenow={width}
        onPointerDown={event => { if (event.button === 0) event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) resize(event.clientX - (event.currentTarget.parentElement?.getBoundingClientRect().left ?? 0)); }}
        onKeyDown={event => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          resize(width + (event.key === "ArrowRight" ? 16 : -16));
        }} />
    </nav>
  </aside>;
}

export default function ModuleHome() {
  const english = useLocale().locale === "en";
  return <main className="module-home" aria-label={english ? "Home" : "首頁"}>
    {modules.map(module => <section className="module-home-card ledger-season-card" data-art="canvas" key={module.path} style={{ backgroundImage: "linear-gradient(90deg,#080b0eef 0%,#080b0eb8 48%,#080b0e18 100%),url(" + module.art + ")" }}>
      <div className="ledger-season-copy"><h2>{english ? module.en : module.zh}</h2>
      <p>{module.description[english ? 1 : 0]}</p>
      <NavLink className="ledger-season-enter" to={module.path}>{english ? "Open " + module.en : "進入" + module.zh}</NavLink></div>
    </section>)}
  </main>;
}

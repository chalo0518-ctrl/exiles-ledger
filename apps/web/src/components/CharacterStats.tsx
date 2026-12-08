import { resolveGem } from "@poe2-regex/data";
import weaponTwoStats from "../assets/ruoa-weapon-ii-stats.json";
import { useShowcase } from "../pages/showcaseState.tsx";
import { useLocale } from "../i18n.tsx";
import GemChip from "./GemChip.tsx";

// In-game character panel captures for RUOA_CETACEA, weapon sets I and II.
const capturedStats = {
  1: { Str: 63, Dex: 27, Int: 254, Life: 1498, LifeUnreserved: 374, Mana: 5356, Spirit: 366, Ward: 44, LightningResist: 75 },
  2: { Str: 70, Dex: 44, Int: 276, Life: 1514, LifeUnreserved: 378, Mana: 5436, Spirit: 401, Ward: 172, LightningResist: 80 },
} as const;

const capturedDefence = {
  EnergyShield: 0, SpiritUnreserved: 224, PanelArmour: 15, PanelEvasion: 0, PanelBlock: 0,
  FireResist: 75, ColdResist: 75, ChaosResist: 75, FlaskManaRecovery: 29.9,
};

export default function CharacterStats() {
  const { locale } = useLocale();
  const { snapshot, weaponSet } = useShowcase();
  const values = weaponSet === 2 ? (snapshot.id === "ruoa-cetacea" ? weaponTwoStats : undefined) : snapshot.pobStats;
  if (values) return <PoBSnapshotStats values={values} weaponSet={weaponSet} captured={snapshot.id === "ruoa-cetacea"} />;
  const title = locale === "en" ? "Character stats" : "角色屬性";
  return (
    <section className="stats-col" aria-label={title}>
      <h2 className="stats-title">{title}</h2>
      <p>{locale === "en" ? "No stats recorded for this weapon set." : "此武器組的屬性未記錄。"}</p>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="stats-row"><span>{label}</span><span>{value}</span></div>;
}

function sectionTitle(title: string, locale: "zh-Hant" | "en") {
  const gem = resolveGem(title, locale);
  return gem ? <GemChip gem={gem} /> : title;
}

function PoBSnapshotStats({ values, weaponSet, captured }: { values: Readonly<Record<string, number>>; weaponSet: 1 | 2; captured: boolean }) {
  const { locale } = useLocale();
  const english = locale === "en";
  const suffix = weaponSet === 1 ? "I" : "II";
  const title = (english ? "Character stats · Weapon set " : "角色屬性 · 武器組 ") + suffix;
  const number = new Intl.NumberFormat(english ? "en-US" : "zh-TW", { maximumFractionDigits: 2 });
  const panel: Record<string, number> = captured ? { ...capturedDefence, ...capturedStats[weaponSet] } : {};
  function formatStat(key: string, suffix: string) {
    const value = key === "EffectiveMovementSpeedMod" ? (values[key] - 1) * 100
      : key === "CritMultiplier" ? values[key] * 100 : (panel[key] ?? values[key]);
    if (key === "Life" && (panel.LifeUnreserved ?? values.LifeUnreserved) != null) {
      return number.format(panel.LifeUnreserved ?? values.LifeUnreserved) + " / " + number.format(value);
    }
    if (captured && key === "Spirit") return number.format(panel.SpiritUnreserved) + " / " + number.format(value);
    const uncapped = captured ? ({ FireResist: 79, ColdResist: 75, LightningResist: 81, ChaosResist: 78 } as Record<string, number>)[key] : undefined;
    if (uncapped != null) return number.format(value) + "% (" + uncapped + "%)";
    if (key === "TotalEHP" || key.endsWith("MaximumHitTaken") || ["AverageHit", "Speed", "CritChance", "CritMultiplier"].includes(key)) {
      if (Math.abs(value) >= 1_000_000) return number.format(value / 1_000_000) + " Million" + suffix;
      if (Math.abs(value) >= 1_000) return number.format(Math.round(value / 1_000)) + "K" + suffix;
    }
    return number.format(value) + suffix;
  }
  const groups: { en: string; zh: string; rows: [string, string, string, string?][] }[] = [
    { en: "Character", zh: "角色", rows: [
      ["Str", "Strength", "力量"], ["Dex", "Dexterity", "敏捷"], ["Int", "Intelligence", "智慧"],
      ["EffectiveMovementSpeedMod", "Movement speed modifier", "移動速度修正", "%"],
    ] },
    { en: "Defence and resources", zh: "防禦與資源", rows: [
      ["Life", "Life", "生命"], ["EnergyShield", "Energy Shield", "能量護盾"],
      ["Mana", "Mana", "魔力"], ["Ward", "Ward", "保護"],
      ["PanelArmour", "Armour (character panel)", "護甲（角色面板）", "%"], ["PanelEvasion", "Evasion (character panel)", "閃避（角色面板）", "%"], ["PanelBlock", "Block (character panel)", "格擋（角色面板）", "%"],
      ["FlaskManaRecovery", "Flask mana recovery per second", "藥劑每秒魔力恢復"], ["ManaRegenRecovery", "Mana recovery per second", "每秒魔力回復"],
      ["Spirit", "Spirit", "精魂"], ["Armour", "Armour", "護甲值"], ["Evasion", "Evasion rating", "閃避值"],
      ["EffectiveBlockChance", "Effective block chance", "有效格擋率", "%"],
      ["FireResist", "Fire resistance", "火焰抗性", "%"], ["ColdResist", "Cold resistance", "冰冷抗性", "%"],
      ["LightningResist", "Lightning resistance", "閃電抗性", "%"], ["ChaosResist", "Chaos resistance", "混沌抗性", "%"],
      ["TotalEHP", "Effective Health Pool", "有效生命池"],
      ["PhysicalMaximumHitTaken", "Physical maximum hit", "最大承受物理傷害"],
      ["LightningMaximumHitTaken", "Lightning maximum hit", "最大承受閃電傷害"],
      ["FireMaximumHitTaken", "Fire maximum hit", "最大承受火焰傷害"],
      ["ColdMaximumHitTaken", "Cold maximum hit", "最大承受冰冷傷害"],
      ["ChaosMaximumHitTaken", "Chaos maximum hit", "最大承受混沌傷害"],
    ] },
    { en: "Grim Pillars", zh: "恐怖之柱", rows: [
      ["AverageHit", "Average hit", "平均擊中傷害"], ["Speed", "Cast rate", "施放頻率", english ? "/s" : "／秒"],
      ["CritChance", "Critical strike chance", "暴擊率", "%"],
      ["CritMultiplier", "Critical multiplier", "暴擊傷害倍率", "%"],
      ["HitChance", "Hit chance", "命中率", "%"],
      ["AreaOfEffectRadiusMetres", "Area radius", "範圍半徑", english ? " m" : " 公尺"],
    ] },
  ];
  return (
    <section className="stats-col" aria-label={title}>
      <h2 className="stats-title">{title}</h2>
      <p className="text-xs text-muted">{captured ? (english ? "Game panel + saved PoB2 estimates" : "遊戲面板與 PoB2 快照估算") : english ? "Saved PoB2 calculation · 0.5" : "PoB2 儲存的計算結果 · 0.5"}</p>
      {groups.map(({ en, zh, rows }) => (
        <div key={en}>
          <h3 className="stats-section">{sectionTitle(english ? en : zh, locale)}</h3>
          {rows.map(([key, enLabel, zhLabel, suffix = ""]) => (panel[key] ?? values[key]) != null &&
            <Row key={key} label={(english ? enLabel : zhLabel) + (captured && panel[key] == null ? " · PoB2" : "")} value={formatStat(key, suffix)} />)}
        </div>
      ))}
    </section>
  );
}

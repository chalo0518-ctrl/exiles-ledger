import "@fontsource-variable/noto-sans-tc";
import "./DuskScratchCard.css";
import "./EquipmentRows.css";
import { parseGrantedSkill, resolveGem, type MemorialMod, type MemorialGear, type UiLocale } from "@poe2-regex/data";
import GemChip from "./GemChip.tsx";

export function marketItemTitle(gear: MemorialGear, locale: UiLocale): string {
  const base = locale === "en" ? gear.baseEn || gear.baseZh : gear.baseZh || gear.baseEn;
  return localizedName(gear, locale) || base;
}

export default function MarketItemCard({ gear, locale }: { gear: MemorialGear; locale: UiLocale }) {
  const name = marketItemTitle(gear, locale);
  const base = locale === "en" ? gear.baseEn || gear.baseZh : gear.baseZh || gear.baseEn;
  const quality = locale === "en" ? gear.qualityEn : gear.qualityZh || gear.qualityEn;
  const flavour = locale === "en" ? gear.flavourEn : gear.flavourZh || gear.flavourEn;
  const mirrored = locale === "en" ? gear.mirroredEn : gear.mirroredZh || gear.mirroredEn;
  const mods = gear.mods ?? [];
  const baseMods = mods.length ? mods.filter((mod) => mod.kind === "implicit") : gear.implicits.map((row) => ({ ...row, kind: "implicit" }));
  const isGranted = (row: (typeof baseMods)[number]) => /^(?:Grants Skill|賦予技能)\s*[:：]/iu.test(line(row, locale).trim());

  const affixes: MemorialMod[] = mods.length
    ? mods.filter((mod) => !["implicit", "socket", "corrupted", "enchanted"].includes(mod.kind))
    : gear.affixes.map((row) => ({ ...row, kind: "explicit" }));
  const order = (kind: string) => kind === "fractured" ? 0 : kind === "desecrated" ? 2 : kind === "crafted" ? 3 : 1;
  affixes.sort((a, b) => order(a.kind) - order(b.kind));
  const runeFrame = gear.rarity === "unique" && /runeforged|runemastered|符鍛|符煉/iu.test([gear.baseEn, gear.baseZh].join(" "));
  const unique = gear.rarity === "unique";
  const sockets = combineSocketLevels(mods.filter((mod) => mod.kind === "socket"));
  const grouped = affixes.some((mod) => mod.generation);

  return (
    <article lang={locale === "en" ? "en" : "zh-Hant"} className={`market-item market-item--${gear.rarity || "normal"}`}>
      <div className="market-item-copy" data-rune-frame={runeFrame || undefined} data-vaal-emblem={gear.rarity === "unique" && gear.nameEn === "Saitha's Spear" || undefined}>
        <div className="market-item-name">
          <h2>{name}</h2>
          {base && base !== name ? <p>{base}</p> : null}
        </div>
        {(quality || gear.itemLevel || gear.stats?.length) ? <section className="market-item-group market-item-stats">
          {gear.itemLevel ? <p>{(locale === "en" ? gear.itemClassEn : gear.itemClassZh) && <>{locale === "en" ? gear.itemClassEn : gear.itemClassZh} · </>}{locale === "en" ? "Item level" : "物品等級"} {gear.itemLevel}</p> : null}
          {quality ? <p>{quality.includes("品質") || quality.includes("Quality") ? quality : `${locale === "en" ? "Quality" : "品質"}: ${quality}`}</p> : null}
          {(gear.stats ?? []).map((row) => (
            <p key={row.textEn || row.textZh} className="mt-1">
              {line(row, locale)}
            </p>
          ))}
        </section> : null}
        {(gear.requirementsZh || gear.requirementsEn) && <p className="market-item-group">{locale === "en" ? gear.requirementsEn || gear.requirementsZh : gear.requirementsZh || gear.requirementsEn}</p>}
        {[
          { label: locale === "en" ? "Enchant" : "附魔", rows: mods.filter((mod) => mod.kind === "enchanted") },
          { label: "", rows: sockets },
          { label: "", rows: baseMods.filter(isGranted) },
          { label: locale === "en" ? "Implicit" : "固定", rows: baseMods.filter((mod) => !isGranted(mod)) },          { label: locale === "en" ? "Prefixes" : "前綴", rows: affixes.filter((mod) => mod.generation === "prefix") },
          { label: locale === "en" ? "Suffixes" : "後綴", rows: affixes.filter((mod) => mod.generation === "suffix") },
          { label: unique ? (locale === "en" ? "Unique" : "傳奇") : grouped ? (locale === "en" ? "Other modifiers" : "其他詞條") : "", rows: affixes.filter((mod) => !mod.generation) },
          { label: "", rows: mods.filter((mod) => mod.kind === "corrupted") },
        ].map(({ label, rows }, index) => rows.length > 0 && (
          <div className="market-item-group affix-block" key={index}>
            <ul>
              {rows.map((mod, rowIndex) => {
                const marker = mod.kind === "crafted" ? "C" : mod.kind === "enchanted" ? "E"
                  : mod.kind === "implicit" && !isGranted(mod) ? "I"
                  : unique && mod.kind === "explicit" ? "U"
                  : "verifiedTier" in mod && mod.verifiedTier ? "T" + mod.verifiedTier : "";
                return <li key={rowIndex} className="equipment-row" data-kind={mod.kind} data-granted={isGranted(mod) || undefined}>
                  <small>{rowIndex === 0 ? label : ""}</small>
                  <span>{renderModLine(rollText(gear, mod, locale), locale, isGranted(mod))}</span>
                  <small>{marker}</small>
                </li>;
              })}            </ul>
          </div>
        ))}
        {(gear.notables ?? []).map((notable) => (
          <div key={notable.nameEn || notable.nameZh} className="mt-3">
            <p className="text-sm text-[#d7b56a]">{locale === "en" ? notable.nameEn : notable.nameZh}</p>
            {notable.mods.map((mod) => (
              <p key={`${mod.textZh}-${mod.textEn}`} className="mt-1 text-sm text-paper">
                {line(mod, locale)}
              </p>
            ))}
          </div>
        ))}
        {mirrored ? <p className="mt-3 text-sm text-[#8fb4e8]">{mirrored}</p> : null}
        {gear.weaponSet && <p className="market-item-group equipped-set">{locale === "en" ? "Equipped · Weapon set" : "已裝備：武器套裝"} {gear.weaponSet}</p>}
        {flavour ? <p className="market-item-group market-item-flavour">{flavour}</p> : null}
      </div>
    </article>
  );
}

function renderModLine(text: string, locale: UiLocale, granted: boolean) {
  if (!granted) return text;
  const parsed = parseGrantedSkill(text);
  const gem = parsed ? resolveGem(parsed.name, locale) : null;
  if (!parsed || !gem) return text;
  return (
    <>
      {parsed.prefix}
      <GemChip gem={gem} />
    </>
  );
}

function line(row: { textZh: string; textEn: string }, locale: UiLocale): string {
  return locale === "en" ? row.textEn || row.textZh : row.textZh || row.textEn;
}

function localizedName(gear: { nameZh: string; nameEn: string }, locale: UiLocale): string {
  if (locale === "en" || !gear.nameZh) return gear.nameEn || gear.nameZh;
  return gear.nameZh.replace(/(?<=\p{Script=Han})\s+(?=\p{Script=Han})/gu, "");
}

// PoE2DB: Sylvans_Effigy, introduced in 0.5. Match the recorded modifier
// before annotating its roll so other sources on the same item stay intact.
const effigyRolls: [RegExp, string][] = [
  [/^\d+% increased Spirit$/i, "50–75"],
  [/^Allies in your Presence Regenerate \d+ Life per second$/i, "50–100"],
  [/^\+\d+ to all Attributes$/i, "6–12"],
  [/^Companions deal \d+% increased damage to your Marked targets$/i, "50–100"],
];

function rollText(gear: MemorialGear, mod: MemorialMod, locale: UiLocale): string {
  const text = line(mod, locale);
  if (mod.rollBounds?.length && !text.includes("(")) {
    const numbers = /-?\d+(?:\.\d+)?/g;
    const bounds = mod.rollBounds;
    if (text.match(numbers)?.length === bounds.length) {
      let index = 0;
      return text.replace(numbers, value => {
        const [low, high] = bounds[index++];
        return low === high ? value : value + "(" + low + "–" + high + ")";
      });
    }
  }
  if (gear.nameEn !== "Sylvan's Effigy" || mod.kind !== "explicit") return text;
  const range = effigyRolls.find(([pattern]) => pattern.test(mod.textEn.trim()));
  if (range) return text.replace(/\d+/, (roll) => roll + "(" + range[1] + ")");
  if (mod.textEn === "You can have any number of Companions of different types") {
    return text + (locale === "en" ? " — Fixed value" : " — 無法變動的值");
  }
  return text;
}
function combineSocketLevels(rows: MemorialMod[]): MemorialMod[] {
  const levels = /^\+(\d+) to Level of all Spell Skills$/i;
  const matches = rows.filter(row => levels.test(row.textEn));
  if (matches.length < 2) return rows;
  const total = matches.reduce((sum, row) => sum + Number(levels.exec(row.textEn)![1]), 0);
  const first = matches[0];
  return rows.flatMap(row => row === first ? [{ ...row, textEn: row.textEn.replace(/\d+/, String(total)), textZh: row.textZh.replace(/\d+/, String(total)) }] : levels.test(row.textEn) ? [] : [row]);
}
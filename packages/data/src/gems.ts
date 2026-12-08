import type { UiLocale } from "./types.ts";

/**
 * Skill gems the site already prints by name.
 * Colour is the poe2db skill-list class: gem_red, gem_green, gem_blue, or
 * gemitem when the row has no strength / dexterity / intelligence colour.
 * Icons are the chronicle 4k skill art already used for Spellslinger.
 * Traditional Chinese names are the /tw labels. This list has no zh-Hans.
 */
export type GemColor = "red" | "green" | "blue" | "item";
export type GemKind = "skill" | "support";

export type ResolvedGem = {
  slug: string;
  nameEn: string;
  nameZh: string;
  label: string;
  color: GemColor;
  kind: GemKind;
  href: string;
  iconUrl: string | null;
};

export type GrantedSkillLine = {
  level: number;
  name: string;
  prefix: string;
};

export type GemTextPart =
  | { kind: "text"; value: string }
  | { kind: "gem"; query: string; raw: string };

type GemRecord = {
  slug: string;
  nameEn: string;
  nameZh: string;
  color: GemColor;
  kind: GemKind;
  iconUrl?: string;
};

const SKILL_ICON = (file: string) =>
  `https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/${file}.webp`;

const GEMS: readonly GemRecord[] = [
  {
    slug: "Spellslinger",
    nameEn: "Spellslinger",
    nameZh: "拋法者",
    color: "blue",
    kind: "skill",
    iconUrl: SKILL_ICON("spellslingerweaponskill"),
  },
  {
    slug: "Purity_of_Lightning",
    nameEn: "Purity of Lightning",
    nameZh: "閃電淨化",
    color: "blue",
    kind: "skill",
    iconUrl: SKILL_ICON("purityoflightningweaponskill"),
  },
  {
    slug: "Discipline",
    nameEn: "Discipline",
    nameZh: "紀律",
    color: "blue",
    kind: "skill",
    iconUrl: SKILL_ICON("disciplineweaponskill"),
  },
  {
    slug: "Azmerian_Wolf",
    nameEn: "Azmerian Wolf",
    nameZh: "阿茲莫里巨狼",
    color: "item",
    kind: "skill",
    iconUrl: SKILL_ICON("thepackleaderbaseminionskill"),
  },
  {
    slug: "Elemental_Conflux",
    nameEn: "Elemental Conflux",
    nameZh: "元素匯流",
    color: "blue",
    kind: "skill",
    iconUrl: SKILL_ICON("elementalconfluxskill"),
  },
  {
    slug: "Grim_Pillars",
    nameEn: "Grim Pillars",
    nameZh: "恐怖之柱",
    color: "item",
    kind: "skill",
    iconUrl: SKILL_ICON("expeditiongrimpillars"),
  },
];

const BY_KEY = new Map<string, GemRecord>();
for (const gem of GEMS) {
  for (const alias of [gem.slug, gem.nameEn, gem.nameZh]) {
    BY_KEY.set(gemKey(alias), gem);
  }
}

/** Chronicle language path. English UI uses /us/; Traditional Chinese uses /tw/. */
export function chronicleGemHref(slug: string, locale: UiLocale): string {
  return `https://poe2db.tw/${locale === "en" ? "us" : "tw"}/${slug}`;
}

/** Chronicle CDN art only. Anything else is treated as missing art. */
export function gemIconUrl(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.hostname !== "cdn.poe2db.tw") return null;
    return url;
  } catch {
    return null;
  }
}

export function resolveGem(query: string, locale: UiLocale): ResolvedGem | null {
  const gem = BY_KEY.get(gemKey(query));
  if (!gem) return null;
  return {
    slug: gem.slug,
    nameEn: gem.nameEn,
    nameZh: gem.nameZh,
    label: locale === "en" ? gem.nameEn : gem.nameZh,
    color: gem.color,
    kind: gem.kind,
    href: chronicleGemHref(gem.slug, locale),
    iconUrl: gemIconUrl(gem.iconUrl),
  };
}

/**
 * A memorial line that already names one granted skill.
 * Other sentences are not scanned for gem names.
 */
export function parseGrantedSkill(line: string): GrantedSkillLine | null {
  const match = /^(?:Grants Skill|賦予技能)\s*[:：]\s*(?:Level\s+)?(\d+)\s*級?\s+(.+)$/iu.exec(line.trim());
  if (!match) return null;
  const name = match[2].trim();
  const nameAt = line.lastIndexOf(name);
  if (!name || nameAt < 0) return null;
  const level = Number(match[1]);
  if (!Number.isInteger(level)) return null;
  return { level, name, prefix: line.slice(0, nameAt) };
}

const GEM_SHORTCODE = /\[\[gem:([^\]\r\n]+)\]\]/g;

/** Explicit `[[gem:name]]` tokens only. Bare gem names stay plain text. */
export function splitGemShortcodes(text: string): GemTextPart[] {
  const parts: GemTextPart[] = [];
  let cursor = 0;
  for (const match of text.matchAll(GEM_SHORTCODE)) {
    const index = match.index ?? 0;
    if (index > cursor) parts.push({ kind: "text", value: text.slice(cursor, index) });
    const raw = match[0];
    const query = match[1].trim();
    parts.push(query ? { kind: "gem", query, raw } : { kind: "text", value: raw });
    cursor = index + raw.length;
  }
  if (cursor < text.length || parts.length === 0) parts.push({ kind: "text", value: text.slice(cursor) });
  return parts;
}

function gemKey(value: string): string {
  return value.trim().toLowerCase().replace(/[_]+/g, " ").replace(/\s+/g, " ");
}

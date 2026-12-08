import { describe, expect, it } from "vitest";
import {
  gemIconUrl,
  parseGrantedSkill,
  resolveGem,
  splitGemShortcodes,
} from "./gems.ts";

const VISIBLE = [
  {
    nameEn: "Spellslinger",
    nameZh: "拋法者",
    slug: "Spellslinger",
    color: "blue",
    icon: "https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/spellslingerweaponskill.webp",
  },
  {
    nameEn: "Purity of Lightning",
    nameZh: "閃電淨化",
    slug: "Purity_of_Lightning",
    color: "blue",
    icon: "https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/purityoflightningweaponskill.webp",
  },
  {
    nameEn: "Discipline",
    nameZh: "紀律",
    slug: "Discipline",
    color: "blue",
    icon: "https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/disciplineweaponskill.webp",
  },
  {
    nameEn: "Azmerian Wolf",
    nameZh: "阿茲莫里巨狼",
    slug: "Azmerian_Wolf",
    color: "item",
    icon: "https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/thepackleaderbaseminionskill.webp",
  },
  {
    nameEn: "Elemental Conflux",
    nameZh: "元素匯流",
    slug: "Elemental_Conflux",
    color: "blue",
    icon: "https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/elementalconfluxskill.webp",
  },
  {
    nameEn: "Grim Pillars",
    nameZh: "恐怖之柱",
    slug: "Grim_Pillars",
    color: "item",
    icon: "https://cdn.poe2db.tw/image/art/2dart/skillicons/4k/expeditiongrimpillars.webp",
  },
] as const;

describe("chronicle gem resolution", () => {
  it.each(VISIBLE)("resolves $nameEn to the chronicle slug, colour, and icon", (gem) => {
    const zh = resolveGem(gem.nameZh, "zh-Hant");
    const en = resolveGem(gem.nameEn, "en");
    expect(zh).toMatchObject({
      slug: gem.slug,
      label: gem.nameZh,
      nameZh: gem.nameZh,
      color: gem.color,
      kind: "skill",
      href: `https://poe2db.tw/tw/${gem.slug}`,
      iconUrl: gem.icon,
    });
    expect(en).toMatchObject({
      slug: gem.slug,
      label: gem.nameEn,
      href: `https://poe2db.tw/us/${gem.slug}`,
      iconUrl: gem.icon,
    });
    expect(zh?.href).not.toContain("/cn/");
    expect(en?.href).not.toContain("/tw/");
    expect(en?.href).not.toContain("/cn/");
  });

  it("accepts a slug or loose English spelling for the same gem", () => {
    expect(resolveGem("purity_of_lightning", "en")?.slug).toBe("Purity_of_Lightning");
    expect(resolveGem("  SPELLSLINGER ", "zh-Hant")?.label).toBe("拋法者");
  });

  it("does not invent a link for a name that is not an explicit gem", () => {
    expect(resolveGem("未切割技能寶石", "zh-Hant")).toBeNull();
    expect(resolveGem("抛法者", "zh-Hant")).toBeNull();
    expect(resolveGem("", "en")).toBeNull();
    expect(resolveGem("Character", "en")).toBeNull();
  });

  it("drops icon URLs that are not Chronicle CDN art", () => {
    expect(gemIconUrl("")).toBeNull();
    expect(gemIconUrl("https://poe.ninja/icon.png")).toBeNull();
    expect(gemIconUrl("http://cdn.poe2db.tw/image/x.webp")).toBeNull();
    expect(gemIconUrl(VISIBLE[0].icon)).toBe(VISIBLE[0].icon);
  });
});

describe("granted skill fields and gem shortcodes", () => {
  it("reads the skill name out of a memorial granted-skill line", () => {
    expect(parseGrantedSkill("Grants Skill: Level 18 Purity of Lightning")).toEqual({
      level: 18,
      name: "Purity of Lightning",
      prefix: "Grants Skill: Level 18 ",
    });
    expect(parseGrantedSkill("賦予技能: 19 級 阿茲莫里巨狼")).toEqual({
      level: 19,
      name: "阿茲莫里巨狼",
      prefix: "賦予技能: 19 級 ",
    });
  });

  it("leaves ordinary modifier and prose lines alone", () => {
    expect(parseGrantedSkill("+3全部法術技能等級")).toBeNull();
    expect(parseGrantedSkill("Grants effect of Guided Tempest Shrine")).toBeNull();
    expect(parseGrantedSkill("硫酸藥劑與 12 等未切割技能寶石")).toBeNull();
    expect(splitGemShortcodes("開場先放拋法者與紀律")).toEqual([
      { kind: "text", value: "開場先放拋法者與紀律" },
    ]);
  });

  it("splits only explicit [[gem:]] shortcodes", () => {
    expect(splitGemShortcodes("先放 [[gem:紀律]]，再看拋法者。")).toEqual([
      { kind: "text", value: "先放 " },
      { kind: "gem", query: "紀律", raw: "[[gem:紀律]]" },
      { kind: "text", value: "，再看拋法者。" },
    ]);
    expect(splitGemShortcodes("[[gem:Purity of Lightning]]")).toEqual([
      { kind: "gem", query: "Purity of Lightning", raw: "[[gem:Purity of Lightning]]" },
    ]);
    expect(splitGemShortcodes("[[gem:]] 與 [[gem:Not Closed")).toEqual([
      { kind: "text", value: "[[gem:]] 與 [[gem:Not Closed" },
    ]);
  });
});

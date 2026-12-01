import releaseUpdateArt from "../assets/season-1-0-announcement-4k.jpg";
import { SEASON_BD_V1, type BdShowcase } from "@poe2-regex/data";

export type ShowcaseSeason = {
  id: string;
  version: string;
  snapshot: BdShowcase;
  updateImage?: string;
};

export const SHOWCASE_SEASONS: readonly ShowcaseSeason[] = [
  {
    id: "runes-of-aldur",
    version: "0.5",
    snapshot: SEASON_BD_V1,
    updateImage: "https://cdn.mos.cms.futurecdn.net/P4uB2XdCnUnyvRC4k4GSDk.png",
  },
  { id: "early-access", version: "0.1", updateImage: "https://p2.bahamut.com.tw/B/2KU/67/061aa5872192050701c94cb4461ryaf5.JPG", snapshot: { id: "early-access", titleZh: "搶先體驗", titleEn: "Early Access", leagueZh: "Early Access", ninjaUrl: null, memorial: null, recommended: {} } },
  { id: "dawn-of-the-hunt", version: "0.2", updateImage: "https://cdn.mobalytics.gg/assets/poe-2/images/presskit0-2/LayeredKeyArt_HighResLOGO.jpg", snapshot: { id: "dawn-of-the-hunt", titleZh: "狩獵黎明", titleEn: "Dawn of the Hunt", leagueZh: "Dawn of the Hunt", ninjaUrl: null, memorial: null, recommended: {} } },
  { id: "the-third-edict", version: "0.3", updateImage: "https://estaticos-cdn.prensaiberica.es/clip/910134d4-7155-4865-972b-1a511255a440_16-9-discover-aspect-ratio_default_0.jpg", snapshot: { id: "the-third-edict", titleZh: "第三敕令", titleEn: "The Third Edict", leagueZh: "The Third Edict", ninjaUrl: null, memorial: null, recommended: {} } },
  { id: "the-last-of-the-druids", version: "0.4", updateImage: "https://mp1st.com/wp-content/uploads/2025/12/Path-of-Exile-2-The-Last-of-the-Druids-2.png", snapshot: { id: "the-last-of-the-druids", titleZh: "最後的德魯伊", titleEn: "The Last of the Druids", leagueZh: "The Last of the Druids", ninjaUrl: null, memorial: null, recommended: {} } },
  {
    id: "release-1-0",
    version: "1.0",
    updateImage: releaseUpdateArt,
    snapshot: {
      id: "release-1-0",
      titleZh: "Conquerors of Wraeclast",
      titleEn: "Conquerors of Wraeclast",
      ninjaUrl: null,
      memorial: null,
      recommended: {},
    },
  },
];

export function seasonHref(path: string, seasonId?: string | null) {
  return seasonId && seasonId !== "current" && seasonId !== SHOWCASE_SEASONS[0].id
    ? `${path}?season=${encodeURIComponent(seasonId)}`
    : path;
}

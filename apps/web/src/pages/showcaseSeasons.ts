import releaseUpdateArt from "../assets/season-1-0-announcement-4k.jpg";
import releaseTreeArt from "../assets/season-1-0-passive-tree.svg";
import { SEASON_BD_V1, type BdShowcase } from "@poe2-regex/data";

export type ShowcaseSeason = {
  id: string;
  version: string;
  snapshot: BdShowcase;
  updateImage?: string;
  memorialTreeImage?: string;
};

export const SHOWCASE_SEASONS: readonly ShowcaseSeason[] = [
  {
    id: "runes-of-aldur",
    version: "0.5",
    snapshot: SEASON_BD_V1,
    updateImage: "https://cdn.mos.cms.futurecdn.net/P4uB2XdCnUnyvRC4k4GSDk.png",
  },
  { id: "the-last-of-the-druids", version: "0.4", updateImage: "https://mp1st.com/wp-content/uploads/2025/12/Path-of-Exile-2-The-Last-of-the-Druids-2.png", snapshot: { id: "the-last-of-the-druids", titleZh: "最後的德魯伊", titleEn: "The Last of the Druids", leagueZh: "The Last of the Druids", ninjaUrl: null, memorial: null, recommended: {} } },
  {
    id: "release-1-0",
    version: "1.0",
    updateImage: releaseUpdateArt,
    memorialTreeImage: releaseTreeArt,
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

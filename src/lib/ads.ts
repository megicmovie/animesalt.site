/**
 * ProfitOn ad configuration. Test zones — swap the ids/urls here when the
 * production zones are ready; nothing else in the app needs to change.
 */
export const ADS = {
  enabled: true,
  pops: { zone: "147582", src: "//ih.cosetssovkhoz.com/rAOgNY01HSt0/147582" },
  shuffleBox: { zone: "147583", src: "//dj.jointsshott.com/spYhH3sABmj/147583" },
  smartlink: { zone: "149041", url: "https://ov.cabretpardao.com/i1wP5fE3sduOtBD/149041" },
} as const;

export type AdPlacement = "home-top" | "listing-inline" | "detail-mid" | "player-below" | "footer";

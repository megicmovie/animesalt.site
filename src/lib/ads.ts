/**
 * ProfitOn ad configuration. Test zones — swap the ids/urls here when the
 * production zones are ready; nothing else in the app needs to change.
 */
export const ADS = {
  enabled: true,
  pops: { zone: "149536", src: "https://zx.yeukyminbu.com/r2nSSIChce14A4/149536" },
  shuffleBox: { zone: "147583", src: "https://dj.jointsshott.com/spYhH3sABmj/147583" },
  smartlink: { zone: "149041", url: "https://ov.cabretpardao.com/i1wP5fE3sduOtBD/149041" },
} as const;

export type AdPlacement = "home-top" | "listing-inline" | "detail-mid" | "player-below" | "footer";

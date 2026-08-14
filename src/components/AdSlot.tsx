import { ADS, type AdPlacement } from "@/lib/ads";

const LABEL: Record<AdPlacement, string> = {
  "home-top": "Sponsored",
  "listing-inline": "Sponsored",
  "detail-mid": "Sponsored",
  "player-below": "Sponsored",
  footer: "Sponsored",
};

/**
 * Non-intrusive sponsored slot. Renders a labelled smartlink unit — never
 * overlaps content and never auto-triggers.
 */
export function AdSlot({ placement, className = "" }: { placement: AdPlacement; className?: string }) {
  if (!ADS.enabled) return null;

  return (
    <aside
      aria-label="Advertisement"
      className={`w-full overflow-hidden rounded-xl border border-border/60 bg-surface/60 ${className}`}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          {LABEL[placement]}
        </span>
        <a
          href={ADS.smartlink.url}
          target="_blank"
          rel="nofollow sponsored noopener"
          className="truncate text-sm font-medium text-primary hover:underline"
        >
          Support AnimeSat — visit our partner
        </a>
      </div>
    </aside>
  );
}

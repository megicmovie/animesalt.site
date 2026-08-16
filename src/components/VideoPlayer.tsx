import { useEffect, useMemo, useState } from "react";

export type PlayerSource = {
  id: number;
  server_name: string | null;
  provider: string | null;
  language: string | null;
  kind: string | null;
  url: string;
  quality: string | null;
};

export function VideoPlayer({
  sources,
  title,
  poster,
  onHeartbeat,
}: {
  sources: PlayerSource[];
  title: string;
  poster?: string | null | undefined;
  onHeartbeat?: ((seconds: number) => void) | undefined;
}) {
  const [activeId, setActiveId] = useState<number | null>(sources[0]?.id ?? null);
  const [started, setStarted] = useState(false);
  const [playClicks, setPlayClicks] = useState(0);

  const active = useMemo(
    () => sources.find((source) => source.id === activeId) ?? sources[0] ?? null,
    [sources, activeId],
  );

  useEffect(() => {
    setActiveId(sources[0]?.id ?? null);
    setStarted(false);
  }, [sources]);

  useEffect(() => {
    if (!started || !onHeartbeat) return;
    let seconds = 0;
    const timer = window.setInterval(() => {
      seconds += 30;
      onHeartbeat(seconds);
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [started, onHeartbeat]);

  if (!active) {
    return (
      <div className="grid aspect-video w-full place-items-center rounded-xl border border-border bg-surface text-center text-sm text-muted-foreground">
        No streaming server is available for this episode yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-black">
        {started ? (
          <iframe
            key={active.id}
            src={active.url}
            title={title}
            className="h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="origin"
            loading="eager"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              if (playClicks < 3) {
                setPlayClicks((c) => c + 1);
              } else {
                setStarted(true);
              }
            }}
            className="group relative h-full w-full"
            aria-label={`Play ${title}`}
          >
            {poster ? (
              <img src={poster} alt="" className="h-full w-full object-cover opacity-50" />
            ) : null}
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-primary text-2xl text-primary-foreground transition group-hover:scale-110">
                ▶
              </span>
            </span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Servers</span>
        {sources.map((source, index) => {
          const label = source.server_name || source.provider || `Server ${index + 1}`;
          const isActive = source.id === active.id;
          return (
            <button
              key={source.id}
              type="button"
              onClick={() => {
                setActiveId(source.id);
                setStarted(true);
              }}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
              {source.language ? ` · ${source.language}` : ""}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        Playback issues? Switch to another server above. Videos are embedded from third-party providers.
      </p>
    </div>
  );
}

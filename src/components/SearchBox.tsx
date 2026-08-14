import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { DEFAULT_CATALOG_SEARCH } from "@/lib/search-params";
import { getSuggestions } from "@/lib/catalog.functions";

export function SearchBox({ autoFocus = false, onDone }: { autoFocus?: boolean; onDone?: () => void }) {
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const suggest = useServerFn(getSuggestions);
  const boxRef = useRef<HTMLDivElement>(null);

  const { data } = useQuery({
    queryKey: ["suggest", term],
    queryFn: () => suggest({ data: { term } }),
    enabled: term.trim().length >= 2,
    staleTime: 60_000,
  });

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={boxRef} className="relative w-full">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          const q = term.trim();
          if (!q) return;
          setOpen(false);
          onDone?.();
          navigate({ to: "/search", search: { ...DEFAULT_CATALOG_SEARCH, q } });
        }}
      >
        <label htmlFor="site-search" className="sr-only">
          Search anime
        </label>
        <input
          id="site-search"
          value={term}
          autoFocus={autoFocus}
          onChange={(event) => {
            setTerm(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search anime, movies, Hindi dub…"
          className="h-10 w-full rounded-full border border-border bg-surface px-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />
      </form>

      {open && (data?.length ?? 0) > 0 ? (
        <div className="absolute z-50 mt-2 max-h-[70vh] w-full overflow-y-auto rounded-xl border border-border bg-popover p-2 shadow-2xl">
          {data!.map((item) => (
            <Link
              key={item.id}
              to="/anime/$slug"
              params={{ slug: item.slug }}
              onClick={() => {
                setOpen(false);
                onDone?.();
              }}
              className="flex items-center gap-3 rounded-lg p-2 hover:bg-surface-2"
            >
              {item.poster_url ? (
                <img src={item.poster_url} alt="" className="h-14 w-10 shrink-0 rounded object-cover" loading="lazy" />
              ) : (
                <div className="h-14 w-10 shrink-0 rounded bg-surface-2" />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.english_title || item.title}</p>
                <p className="text-xs text-muted-foreground">
                  {item.type} {item.year ? `• ${item.year}` : ""}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

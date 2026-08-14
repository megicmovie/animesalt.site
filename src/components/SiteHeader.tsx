import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { SearchBox } from "./SearchBox";
import { DEFAULT_CATALOG_SEARCH } from "@/lib/search-params";
import { SITE } from "@/lib/site";

const NAV = [
  { label: "Home", to: "/" },
  { label: "Browse", to: "/browse" },
  { label: "Series", to: "/series" },
  { label: "Movies", to: "/movies" },
  { label: "Hindi Dub", to: "/hindi-dubbed-anime" },
  { label: "Genres", to: "/genres" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 lg:gap-6">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary font-display text-sm font-black text-primary-foreground">
            AS
          </span>
          <span className="hidden font-display text-lg font-bold tracking-tight sm:block">{SITE.name}</span>
        </Link>

        <nav aria-label="Primary" className="hidden min-w-0 items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              search={{ ...DEFAULT_CATALOG_SEARCH } as never}
              activeOptions={{ exact: item.to === "/" }}
              activeProps={{ className: "bg-surface-2 text-foreground" }}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden w-56 xl:block">
            <SearchBox />
          </div>
          <Link
            to="/library"
            className="hidden rounded-full border border-border px-3 py-1.5 text-sm font-medium text-foreground transition hover:border-primary hover:text-primary sm:block"
          >
            My List
          </Link>
          <Link
            to="/auth"
            className="rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Sign in
          </Link>
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="grid h-9 w-9 place-items-center rounded-lg border border-border lg:hidden"
          >
            <span className="text-lg leading-none">{open ? "×" : "☰"}</span>
          </button>
        </div>
      </div>

      <div className="px-4 pb-3 xl:hidden">
        <SearchBox />
      </div>

      {open ? (
        <nav aria-label="Mobile" className="border-t border-border bg-surface px-4 py-3 lg:hidden">
          <ul className="grid grid-cols-2 gap-2">
            {[...NAV, { label: "My List", to: "/library" } as const].map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  search={{ ...DEFAULT_CATALOG_SEARCH } as never}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg bg-surface-2 px-3 py-2 text-sm font-medium"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

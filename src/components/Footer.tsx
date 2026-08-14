import { Link } from "@tanstack/react-router";
import { DEFAULT_CATALOG_SEARCH } from "@/lib/search-params";
import { SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-14 border-t border-border/70 bg-surface/50">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary font-display text-sm font-black text-primary-foreground">
                AS
              </span>
              <span className="font-display text-lg font-bold">{SITE.name}</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{SITE.description}</p>
          </div>

          <nav aria-label="Browse">
            <h2 className="text-sm font-semibold">Browse</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link to="/browse" search={DEFAULT_CATALOG_SEARCH} className="hover:text-primary">All anime</Link></li>
              <li><Link to="/series" search={{ page: 1 }} className="hover:text-primary">Series</Link></li>
              <li><Link to="/movies" search={{ page: 1 }} className="hover:text-primary">Movies</Link></li>
              <li><Link to="/hindi-dubbed-anime" search={{ page: 1 }} className="hover:text-primary">Hindi dubbed anime</Link></li>
              <li><Link to="/genres" className="hover:text-primary">Genres</Link></li>
            </ul>
          </nav>

          <nav aria-label="Account">
            <h2 className="text-sm font-semibold">Account</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link to="/auth" className="hover:text-primary">Sign in</Link></li>
              <li><Link to="/library" className="hover:text-primary">My list</Link></li>
              <li><Link to="/search" search={DEFAULT_CATALOG_SEARCH} className="hover:text-primary">Search</Link></li>
            </ul>
          </nav>

          <nav aria-label="Legal">
            <h2 className="text-sm font-semibold">Legal</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link to="/about" className="hover:text-primary">About</Link></li>
              <li><Link to="/dmca" className="hover:text-primary">DMCA</Link></li>
              <li><Link to="/privacy" className="hover:text-primary">Privacy</Link></li>
              <li><Link to="/terms" className="hover:text-primary">Terms</Link></li>
            </ul>
          </nav>
        </div>

        <p className="mt-8 border-t border-border/70 pt-6 text-xs text-muted-foreground">
          {SITE.name} does not host any video files. All content is provided by third-party services and
          embedded from publicly available sources. © {new Date().getFullYear()} {SITE.domain}
        </p>
      </div>
    </footer>
  );
}

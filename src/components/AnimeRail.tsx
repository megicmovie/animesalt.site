import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { AnimeCard } from "./AnimeCard";
import type { AnimeCardRow } from "@/lib/db.server";

export function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
      <div className="min-w-0">
        <h2 className="truncate text-lg font-bold sm:text-xl">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0 text-sm">{action}</div> : null}
    </div>
  );
}

export function AnimeRail({
  title,
  subtitle,
  items,
  href,
  priority = false,
}: {
  title: string;
  subtitle?: string;
  items: AnimeCardRow[];
  href?: { to: string; search?: Record<string, unknown> };
  priority?: boolean;
}) {
  if (!items.length) return null;

  return (
    <section className="py-5">
      <SectionHeading
        title={title}
        {...(subtitle ? { subtitle } : {})}
        {...(href
          ? {
              action: (
                <Link
                  to={href.to as never}
                  search={(href.search ?? {}) as never}
                  className="font-medium text-primary hover:underline"
                >
                  View all
                </Link>
              ),
            }
          : {})}
      />
      <div className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:gap-4">
        {items.map((item, index) => (
          <div key={item.id} className="w-[132px] shrink-0 snap-start sm:w-[160px] lg:w-[180px]">
            <AnimeCard item={item} priority={priority && index < 6} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function AnimeGrid({ items }: { items: AnimeCardRow[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
      {items.map((item, index) => (
        <AnimeCard key={item.id} item={item} priority={index < 8} />
      ))}
    </div>
  );
}

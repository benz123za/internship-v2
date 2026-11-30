import { SearchIcon } from '@/components/ui/icons';

/** Plain GET form — works without JS and keeps the query in the URL. */
export function SearchBox() {
  return (
    <form action="/search" role="search" className="relative min-w-0 flex-1">
      <label htmlFor="site-search" className="sr-only">
        ค้นหา
      </label>
      <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
      <input
        id="site-search"
        name="q"
        type="search"
        maxLength={50}
        placeholder="ค้นหานักวาด หรือ #แท็ก"
        className="h-10 w-full rounded-full border border-line bg-surface/80 pl-10 pr-4 text-sm placeholder:text-muted/80 transition-colors hover:border-ink/25 focus:border-lume focus:outline-none focus:ring-4 focus:ring-lume/15"
      />
    </form>
  );
}

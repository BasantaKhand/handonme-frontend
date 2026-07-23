"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { LayoutGrid, List, X } from "lucide-react";
import { getBooks } from "@/lib/bookApi";
import BookCard from "@/components/books/BookCard";
import BookCardSkeleton from "@/components/books/BookCardSkeleton";
import { cn } from "@/lib/utils";
import type { Book, BookCondition, ExchangeType } from "@/types";

const CONDITIONS: BookCondition[] = ["Like New", "Good", "Fair", "Worn"];
const EXCHANGE: ExchangeType[] = ["Cash", "Swap", "Both", "Free"];
const CATEGORIES = ["All Books", "Textbooks", "Programming", "Science", "Fiction", "Exam Prep", "Reference"];

const RECENT_KEY = "handonme:recent-searches";

// TEMP (for screenshots): artificial delay before books appear so the shimmer
// skeleton stays on screen long enough to capture. Set to 0 to disable.
const SKELETON_DEBUG_DELAY_MS = 0;

// Terms we can suggest when a search returns nothing (Postel's Law "did you mean").
const KNOWN_TERMS = [
  "programming", "science", "fiction", "reference", "engineering", "commerce",
  "computer science", "mathematics", "physics", "chemistry", "biology",
  "economics", "accounting", "history", "literature", "calculus", "algebra",
];

// Small edit-distance for fuzzy "did you mean" suggestions.
function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function suggestTerm(query: string): string | null {
  const q = query.trim().toLowerCase();
  if (q.length < 3) return null;
  let best: string | null = null;
  let bestDist = Infinity;
  for (const term of KNOWN_TERMS) {
    if (term === q) return null; // exact — no suggestion needed
    const dist = levenshtein(q, term);
    if (dist < bestDist) {
      bestDist = dist;
      best = term;
    }
  }
  // Only suggest when it's a close miss.
  return best && bestDist > 0 && bestDist <= 3 ? best : null;
}

function SearchContent() {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const [term, setTerm] = useState(params.get("q") || "");
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadIndex, setReloadIndex] = useState(0);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [recent, setRecent] = useState<string[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [conditions, setConditions] = useState<Set<string>>(new Set());
  const [exchange, setExchange] = useState<Set<string>>(new Set());
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [category, setCategory] = useState("All Books");
  const [sort, setSort] = useState("newest");

  // Load recent searches (Recognition rather than recall).
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      if (Array.isArray(stored)) setRecent(stored.slice(0, 5));
    } catch {
      /* ignore malformed storage */
    }
  }, []);

  // Keyboard shortcut: press "/" to jump to the search box.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Text search + price bounds run server-side. The multi-select condition and
  // exchange-type filters refine client-side (the API takes single values).
  useEffect(() => {
    setLoading(true);
    setError(false);
    (async () => {
      try {
        // TEMP: hold the skeleton on screen for screenshots (remove when done).
        if (SKELETON_DEBUG_DELAY_MS > 0) {
          await new Promise((r) => setTimeout(r, SKELETON_DEBUG_DELAY_MS));
        }
        const { books } = await getBooks({
          search: term.trim(),
          minPrice: minPrice,
          maxPrice: maxPrice,
        });
        setAllBooks(books);
      } catch {
        setAllBooks([]);
        setError(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [term, minPrice, maxPrice, reloadIndex]);

  const saveRecent = useCallback((value: string) => {
    const v = value.trim();
    if (!v) return;
    setRecent((prev) => {
      const next = [v, ...prev.filter((r) => r.toLowerCase() !== v.toLowerCase())].slice(0, 5);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const removeRecent = (value: string) => {
    setRecent((prev) => {
      const next = prev.filter((r) => r !== value);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const submitSearch = () => {
    setTerm(query);
    saveRecent(query);
  };

  const runSearch = (value: string) => {
    setQuery(value);
    setTerm(value);
    saveRecent(value);
  };

  const toggle = (set: Set<string>, value: string, setter: (s: Set<string>) => void) => {
    const next = new Set(set);
    next.has(value) ? next.delete(value) : next.add(value);
    setter(next);
  };

  const hasActiveFilters =
    conditions.size > 0 ||
    exchange.size > 0 ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    category !== "All Books" ||
    sort !== "newest";

  const clearFilters = () => {
    setConditions(new Set());
    setExchange(new Set());
    setMinPrice("");
    setMaxPrice("");
    setCategory("All Books");
    setSort("newest");
  };

  const results = useMemo(() => {
    let list = [...allBooks];
    if (conditions.size) list = list.filter((b) => conditions.has(b.condition));
    if (exchange.size) list = list.filter((b) => exchange.has(b.exchangeType));
    if (minPrice) list = list.filter((b) => b.price >= Number(minPrice));
    if (maxPrice) list = list.filter((b) => b.price <= Number(maxPrice));
    if (category !== "All Books") {
      const c = category.toLowerCase();
      list = list.filter((b) =>
        `${b.subject ?? ""} ${b.title}`.toLowerCase().includes(c === "textbooks" ? "" : c)
      );
    }
    if (sort === "priceLow") list.sort((a, b) => a.price - b.price);
    if (sort === "newest")
      list.sort(
        (a, b) =>
          new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
      );
    return list;
  }, [allBooks, conditions, exchange, minPrice, maxPrice, category, sort]);

  const suggestion = useMemo(
    () => (!loading && !error && results.length === 0 ? suggestTerm(term) : null),
    [loading, error, results.length, term]
  );

  return (
    <>
      {/* Search header */}
      <div className="bg-forest px-5 py-7 md:px-12">
        <div className="mx-auto max-w-[1400px]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitSearch();
            }}
            className="flex items-center gap-2 rounded-xl bg-white p-1.5"
          >
            <span className="px-2 text-lg">🔍</span>
            <input
              ref={searchInputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search books by title, author, or subject...  (press / to focus)"
              className="flex-1 bg-transparent px-1 py-2 text-sm text-dark placeholder:text-muted focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-forest px-[18px] py-[9px] text-[13px] font-semibold text-white hover:bg-forest-deep disabled:opacity-60"
            >
              {loading && (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              )}
              {loading ? "Searching…" : "Search"}
            </button>
          </form>

          {/* Recent searches */}
          {recent.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-white/70">Recent:</span>
              {recent.map((r) => (
                <span
                  key={r}
                  className="group relative inline-flex items-center rounded-full bg-white/15 pl-3 pr-6 py-1 text-xs font-medium text-white transition-colors hover:bg-white/25"
                >
                  <button onClick={() => runSearch(r)} className="focus:outline-none">
                    {r}
                  </button>
                  <button
                    onClick={() => removeRecent(r)}
                    aria-label={`Remove ${r} from recent searches`}
                    className="absolute right-1.5 flex h-4 w-4 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/20 hover:text-white"
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto grid max-w-[1400px] gap-8 px-5 py-10 md:grid-cols-[280px_1fr] md:px-12">
        {/* Filters */}
        <aside className="h-fit rounded-[14px] border border-mint-dark bg-white p-6 md:sticky md:top-[84px]">
          <div className="mb-5 flex items-center justify-between">
            <div className="font-display text-[17px] font-bold text-dark">Filters</div>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-forest hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          <FilterSection title="Distance">
            <input type="range" min={1} max={20} defaultValue={5} className="w-full accent-forest" />
            <div className="mt-1 flex justify-between text-xs text-muted">
              <span>1km</span>
              <span className="font-semibold text-forest">5km</span>
              <span>20km</span>
            </div>
          </FilterSection>

          <FilterSection title="Condition">
            {CONDITIONS.map((c) => (
              <label key={c} className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-mid">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-forest"
                  checked={conditions.has(c)}
                  onChange={() => toggle(conditions, c, setConditions)}
                />
                {c}
              </label>
            ))}
          </FilterSection>

          <FilterSection title="Exchange Type">
            {EXCHANGE.map((e) => (
              <label key={e} className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-mid">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-forest"
                  checked={exchange.has(e)}
                  onChange={() => toggle(exchange, e, setExchange)}
                />
                {e === "Both" ? "Cash + Swap" : e}
              </label>
            ))}
          </FilterSection>

          <FilterSection title="Price Range" last>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full rounded-[10px] border-[1.5px] border-mint-dark px-3 py-2 text-[13px] focus:border-forest focus:outline-none"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full rounded-[10px] border-[1.5px] border-mint-dark px-3 py-2 text-[13px] focus:border-forest focus:outline-none"
              />
            </div>
          </FilterSection>
        </aside>

        {/* Results */}
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-muted">{results.length} books found</span>
            <div className="flex items-center gap-3">
              {/* Grid / list view toggle (Flexibility & efficiency). */}
              <div className="flex overflow-hidden rounded-[10px] border-[1.5px] border-mint-dark">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  aria-label="Grid view"
                  aria-pressed={view === "grid"}
                  className={cn(
                    "flex items-center px-2.5 py-2 transition-colors",
                    view === "grid" ? "bg-forest text-white" : "bg-white text-mid hover:bg-mint"
                  )}
                >
                  <LayoutGrid size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setView("list")}
                  aria-label="List view"
                  aria-pressed={view === "list"}
                  className={cn(
                    "flex items-center px-2.5 py-2 transition-colors",
                    view === "list" ? "bg-forest text-white" : "bg-white text-mid hover:bg-mint"
                  )}
                >
                  <List size={16} />
                </button>
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-[10px] border-[1.5px] border-mint-dark px-3.5 py-2 text-[13px] focus:border-forest focus:outline-none"
              >
                <option value="newest">Newest Listed</option>
                <option value="priceLow">Price: Low to High</option>
              </select>
            </div>
          </div>

          <div className="mb-5 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-full border-[1.5px] px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                  category === c
                    ? "border-forest bg-forest text-white"
                    : "border-mint-dark bg-white text-mid hover:border-forest hover:bg-forest hover:text-white"
                )}
              >
                {c}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <BookCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center rounded-[14px] border border-dashed border-mint-dark bg-white py-16 text-center">
              <span className="text-4xl">⚠️</span>
              <p className="mt-3 text-sm text-muted">
                Something went wrong. Please try again.
              </p>
              <button
                onClick={() => setReloadIndex((i) => i + 1)}
                className="mt-4 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
              >
                Retry
              </button>
            </div>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[14px] border border-dashed border-mint-dark bg-white py-16 text-center">
              <span className="text-5xl">🔍</span>
              <p className="mt-3 text-sm text-muted">
                No books match your search. Try different keywords or clear filters.
              </p>
              {suggestion && (
                <p className="mt-2 text-sm text-mid">
                  Did you mean{" "}
                  <button
                    onClick={() => runSearch(suggestion)}
                    className="font-semibold text-forest hover:underline"
                  >
                    {suggestion}
                  </button>
                  ?
                </p>
              )}
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-4 rounded-full border-2 border-forest px-5 py-2.5 text-sm font-semibold text-forest hover:bg-mint"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div
              className={cn(
                view === "grid"
                  ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
                  : "flex flex-col gap-4"
              )}
            >
              {results.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function FilterSection({
  title,
  children,
  last,
}: {
  title: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div className={cn("mb-6 pb-6", !last && "border-b border-mint-dark")}>
      <div className="mb-3 text-[13px] font-bold uppercase tracking-wide text-dark">
        {title}
      </div>
      {children}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-muted">Loading…</div>}>
      <SearchContent />
    </Suspense>
  );
}

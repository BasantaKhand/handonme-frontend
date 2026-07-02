"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getBooks } from "@/lib/bookApi";
import BookGrid from "@/components/books/BookGrid";
import { cn } from "@/lib/utils";
import type { Book, BookCondition, ExchangeType } from "@/types";

const CONDITIONS: BookCondition[] = ["Like New", "Good", "Fair", "Worn"];
const EXCHANGE: ExchangeType[] = ["Cash", "Swap", "Both", "Free"];
const CATEGORIES = ["All Books", "Textbooks", "Programming", "Science", "Fiction", "Exam Prep", "Reference"];

function SearchContent() {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const [term, setTerm] = useState(params.get("q") || "");
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const [conditions, setConditions] = useState<Set<string>>(new Set());
  const [exchange, setExchange] = useState<Set<string>>(new Set());
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [category, setCategory] = useState("All Books");
  const [sort, setSort] = useState("newest");

  // Text search + price bounds run server-side. The multi-select condition and
  // exchange-type filters refine client-side (the API takes single values).
  useEffect(() => {
    setLoading(true);
    (async () => {
      try {
        const { books } = await getBooks({
          search: term.trim(),
          minPrice: minPrice,
          maxPrice: maxPrice,
        });
        setAllBooks(books);
      } catch {
        setAllBooks([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [term, minPrice, maxPrice]);

  const submitSearch = () => setTerm(query);

  const toggle = (set: Set<string>, value: string, setter: (s: Set<string>) => void) => {
    const next = new Set(set);
    next.has(value) ? next.delete(value) : next.add(value);
    setter(next);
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

  return (
    <>
      {/* Search header */}
      <div className="bg-forest px-5 py-7 md:px-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch();
          }}
          className="mx-auto flex max-w-[1400px] items-center gap-2 rounded-xl bg-white p-1.5"
        >
          <span className="px-2 text-lg">🔍</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search books by title, author, or subject..."
            className="flex-1 bg-transparent px-1 py-2 text-sm text-dark placeholder:text-muted focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-forest px-[18px] py-[9px] text-[13px] font-semibold text-white hover:bg-forest-deep"
          >
            Search
          </button>
        </form>
      </div>

      <div className="mx-auto grid max-w-[1400px] gap-8 px-5 py-10 md:grid-cols-[280px_1fr] md:px-12">
        {/* Filters */}
        <aside className="h-fit rounded-[14px] border border-mint-dark bg-white p-6 md:sticky md:top-[84px]">
          <div className="font-display mb-5 text-[17px] font-bold text-dark">Filters</div>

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
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-[10px] border-[1.5px] border-mint-dark px-3.5 py-2 text-[13px] focus:border-forest focus:outline-none"
            >
              <option value="newest">Newest Listed</option>
              <option value="priceLow">Price: Low to High</option>
            </select>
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
                <div key={i} className="h-64 animate-pulse rounded-[14px] border border-mint-dark bg-white" />
              ))}
            </div>
          ) : (
            <BookGrid books={results} columns={3} emptyMessage="No books match your filters." />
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

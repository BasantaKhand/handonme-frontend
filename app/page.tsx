import Link from "next/link";
import { Search, BookOpen, Repeat, ShieldCheck, ArrowRight } from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "List in seconds",
    desc: "Snap a photo, set your price or swap terms, and your book is live.",
  },
  {
    icon: Repeat,
    title: "Buy, swap or gift",
    desc: "Flexible exchange options so books find their next reader easily.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted community",
    desc: "Verified members and ratings keep every hand-off safe and friendly.",
  },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-mint to-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-medium text-forest shadow-sm">
              📚 Give your books a second life
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight text-forest-deep md:text-5xl">
              The friendly way to buy, swap, and pass on books.
            </h1>
            <p className="mt-4 max-w-md text-base text-mid">
              HandOnMe connects readers nearby so great books never gather dust.
              Find your next read or hand off the ones you have loved.
            </p>

            {/* Search bar */}
            <form
              action="/search"
              className="mt-7 flex max-w-md items-center gap-2 rounded-full border border-mint-dark bg-white p-1.5 shadow-sm"
            >
              <Search size={18} className="ml-3 text-muted" />
              <input
                name="q"
                placeholder="Search by title, author, or subject"
                className="flex-1 bg-transparent px-2 py-2 text-sm text-dark placeholder:text-muted focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-forest px-5 py-2 text-sm font-semibold text-white hover:bg-forest-deep"
              >
                Search
              </button>
            </form>

            <div className="mt-6 flex items-center gap-3">
              <Link
                href="/list"
                className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-deep"
              >
                List a Book <ArrowRight size={16} />
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-full border border-forest px-5 py-3 text-sm font-semibold text-forest hover:bg-mint"
              >
                Browse Books
              </Link>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative hidden md:block">
            <div className="ml-auto flex h-80 w-80 items-center justify-center rounded-3xl bg-forest text-8xl shadow-lg">
              📚
            </div>
            <div className="absolute -bottom-4 left-0 rounded-2xl bg-white px-5 py-3 shadow-md">
              <p className="text-2xl font-bold text-forest">2,400+</p>
              <p className="text-xs text-muted">books shared and counting</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-mint-dark bg-white p-6 shadow-sm"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-mint text-forest">
                <Icon size={22} />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-dark">{title}</h3>
              <p className="mt-1.5 text-sm text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="flex flex-col items-center justify-between gap-4 rounded-3xl bg-forest-deep px-8 py-10 text-center md:flex-row md:text-left">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Ready to hand off your first book?
            </h2>
            <p className="mt-1 text-sm text-mint/80">
              Join the community and list a book in under a minute.
            </p>
          </div>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-forest-deep hover:bg-mint"
          >
            Get started <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}

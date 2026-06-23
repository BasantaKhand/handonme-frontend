import Link from "next/link";
import BooksNearYou from "@/components/books/BooksNearYou";

const heroCards = [
  { emoji: "📖", title: "Business Studies", sub: "Good condition · 2.3km", price: "Rs. 350" },
  { emoji: "🧪", title: "Chemistry Vol. II", sub: "Like New · 1.1km", price: "Swap Only" },
  { emoji: "💻", title: "C++ Programming", sub: "Fair · 3.8km", price: "Rs. 200" },
  { emoji: "📐", title: "Engineering Maths", sub: "New · 0.8km", price: "Rs. 550" },
];

const steps = [
  {
    icon: "🔍",
    num: "1",
    title: "Search & Filter",
    desc: "Find books by subject, condition, distance, and price. Use our smart filters to discover exactly what you need nearby.",
  },
  {
    icon: "💬",
    num: "2",
    title: "Connect & Negotiate",
    desc: "Message the seller directly in-app. Use quick replies, negotiate price, and schedule a meetup — all in one place.",
  },
  {
    icon: "🤝",
    num: "3",
    title: "Meet & Exchange",
    desc: "Meet at a safe public spot we suggest. Complete the exchange, mark it done, and leave a review for both sides.",
  },
];

const trust = [
  {
    icon: "✅",
    title: "Verified Users",
    desc: "Every user verified via phone or student ID. Verified badges visible on all listings so you know who you're dealing with.",
  },
  {
    icon: "⭐",
    title: "Two-Way Ratings",
    desc: "Both buyers and sellers rate each other after every exchange. Build your reputation and identify trustworthy members.",
  },
  {
    icon: "📍",
    title: "Safe Meetup Spots",
    desc: "We suggest verified public locations near you — libraries, campus gates, and cafes — for every exchange meetup.",
  },
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-forest-deep via-forest to-forest-light px-5 pb-20 pt-24 md:px-12">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 70% 50%, rgba(42,139,80,.3) 0%, transparent 60%)",
          }}
        />
        <div className="relative z-10 mx-auto grid max-w-[1400px] items-center gap-16 md:grid-cols-2">
          <div>
            <div className="fade-up mb-4 text-[13px] font-semibold uppercase tracking-wider text-white/70">
              🇳🇵 Nepal&apos;s First Local Book Exchange
            </div>
            <h1 className="font-display fade-up delay-1 mb-5 text-5xl font-black leading-[1.05] text-white md:text-[58px]">
              Find, Swap
              <br />& Save on
              <br />
              <em className="not-italic text-[#86EFAC]">Books</em>
            </h1>
            <p className="fade-up delay-2 mb-9 max-w-md text-[17px] leading-relaxed text-white/80">
              Connect with nearby students. Exchange textbooks, novels, and
              references — at a fraction of the cost. Verified sellers. Safe
              meetups.
            </p>

            {/* Search */}
            <form
              action="/search"
              className="fade-up delay-3 flex items-center gap-2 rounded-2xl bg-white p-2 shadow-2xl"
            >
              <span className="px-2 text-lg">🔍</span>
              <input
                name="q"
                placeholder="Search by title, subject, ISBN..."
                className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-sm text-dark placeholder:text-muted focus:outline-none"
              />
              <select
                name="location"
                className="hidden shrink-0 rounded-[10px] bg-mint px-3 py-2.5 text-[13px] text-forest focus:outline-none sm:block"
              >
                <option>📍 All of Nepal</option>
                <option>Kathmandu</option>
                <option>Pokhara</option>
                <option>Lalitpur</option>
              </select>
              <button
                type="submit"
                className="shrink-0 rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
              >
                Search
              </button>
            </form>

            {/* Stats */}
            <div className="mt-7 flex gap-8">
              {[
                { num: "2,400+", label: "Books Available" },
                { num: "1,800+", label: "Students Active" },
                { num: "4.9★", label: "Average Rating" },
              ].map((s) => (
                <div key={s.label} className="text-white">
                  <div className="font-display text-[28px] font-bold">{s.num}</div>
                  <div className="mt-0.5 text-xs text-white/70">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero cards */}
          <div className="relative z-10 hidden md:block">
            <div className="grid grid-cols-2 gap-3">
              {heroCards.map((c) => (
                <div
                  key={c.title}
                  className="rounded-xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur-sm"
                >
                  <div className="mb-2 text-3xl">{c.emoji}</div>
                  <div className="font-display text-sm font-semibold">{c.title}</div>
                  <div className="text-[11px] text-white/70">{c.sub}</div>
                  <div className="mt-2 text-lg font-bold text-[#86EFAC]">
                    {c.price}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white px-5 py-20 md:px-12">
        <div className="mx-auto max-w-[1400px]">
          <div className="mb-10 text-center">
            <div className="mb-3 inline-block rounded-full bg-mint px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-forest">
              How It Works
            </div>
            <h2 className="font-display text-3xl font-bold text-dark md:text-4xl">
              Exchange in 3 Simple Steps
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <div
                key={s.num}
                className="rounded-[14px] border border-mint-dark bg-white p-8 text-center"
              >
                <div className="mb-3 text-4xl">{s.icon}</div>
                <div className="font-display mx-auto mb-4 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-forest text-[22px] font-bold text-white">
                  {s.num}
                </div>
                <div className="font-display mb-2 text-lg font-bold text-dark">
                  {s.title}
                </div>
                <p className="text-sm leading-relaxed text-muted">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BOOKS NEAR YOU (server data) */}
      <BooksNearYou limit={4} />

      {/* TRUST */}
      <section className="bg-white px-5 py-20 md:px-12">
        <div className="mx-auto max-w-[1400px]">
          <div className="mb-10 text-center">
            <div className="mb-3 inline-block rounded-full bg-mint px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-forest">
              Safe &amp; Trusted
            </div>
            <h2 className="font-display text-3xl font-bold text-dark md:text-4xl">
              Built for Trust
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {trust.map((t) => (
              <div
                key={t.title}
                className="rounded-[14px] border border-mint-dark bg-white p-8 text-center"
              >
                <div className="mb-4 text-4xl">{t.icon}</div>
                <div className="font-display mb-2 text-lg font-bold text-dark">
                  {t.title}
                </div>
                <p className="text-sm leading-relaxed text-muted">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-forest px-5 py-16 text-center md:px-12">
        <div className="font-display mb-3 text-3xl font-extrabold text-white md:text-4xl">
          Ready to swap your first book?
        </div>
        <div className="mb-8 text-base text-white/80">
          Join 1,800+ students already saving money on books in Nepal
        </div>
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            href="/signup"
            className="rounded-full bg-white px-9 py-4 text-base font-semibold text-forest hover:bg-mint"
          >
            Get Started Free
          </Link>
          <Link
            href="/search"
            className="rounded-full border-2 border-white/50 px-9 py-4 text-base font-semibold text-white hover:bg-white/10"
          >
            Browse Books
          </Link>
        </div>
      </section>
    </>
  );
}

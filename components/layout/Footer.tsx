import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-mint-dark bg-forest-deep text-mint">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:justify-between">
        <div className="max-w-sm">
          <div className="flex items-center gap-2 text-lg font-bold text-white">
            <span aria-hidden>📚</span>
            <span>HandOnMe</span>
          </div>
          <p className="mt-2 text-sm text-mint/80">
            A friendlier way to buy, swap, and pass on the books you love.
          </p>
        </div>

        <div className="flex gap-12 text-sm">
          <div className="space-y-2">
            <p className="font-semibold text-white">Explore</p>
            <Link href="/search" className="block hover:text-white">Browse Books</Link>
            <Link href="/list" className="block hover:text-white">List a Book</Link>
            <Link href="/dashboard" className="block hover:text-white">Dashboard</Link>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-white">Account</p>
            <Link href="/login" className="block hover:text-white">Log in</Link>
            <Link href="/signup" className="block hover:text-white">Sign up</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-mint/70">
        © {new Date().getFullYear()} HandOnMe. Built for book lovers.
      </div>
    </footer>
  );
}

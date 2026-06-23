import Link from "next/link";

const columns = [
  {
    heading: "Platform",
    links: [
      { label: "Browse Books", href: "/search" },
      { label: "List a Book", href: "/list" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "Messages", href: "/chat" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "How It Works", href: "/" },
      { label: "Safety Tips", href: "/" },
      { label: "Dispute Help", href: "/" },
      { label: "Contact Us", href: "/" },
    ],
  },
  {
    heading: "Trust",
    links: [
      { label: "Verified Sellers", href: "/" },
      { label: "Safe Spots Map", href: "/" },
      { label: "Ratings Guide", href: "/" },
      { label: "Report Issue", href: "/" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-forest-deep px-5 pb-8 pt-14 text-white md:px-12">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-12 grid gap-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <div className="font-display mb-3 text-2xl font-bold">
              📚 HandOnMe
            </div>
            <p className="text-sm leading-relaxed text-white/60">
              Nepal&apos;s local book exchange marketplace. Connecting students
              and readers to save money and reduce waste.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.heading}>
              <div className="mb-4 text-[13px] font-bold uppercase tracking-wide text-white/50">
                {col.heading}
              </div>
              <div className="space-y-2.5">
                {col.links.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="block text-sm text-white/70 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 pt-6 text-[13px] text-white/40 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} HandOnMe Nepal. All rights reserved.</span>
          <span>Designed with ❤️ for students</span>
        </div>
      </div>
    </footer>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Help & FAQ — HandOnMe",
  description: "Answers to common questions about buying, swapping, and listing books on HandOnMe.",
};

const faqs = [
  {
    q: "How do I list a book for sale or swap?",
    a: "Click “List a Book” in the top navigation, add at least two clear photos, fill in the title, author, condition, and price (or choose Swap/Free), then publish. Your listing goes live instantly.",
  },
  {
    q: "Is HandOnMe free to use?",
    a: "Yes. Creating an account, browsing, listing books, and messaging sellers are all free. You only ever pay the seller directly for a book you agree to buy.",
  },
  {
    q: "How do exchanges and payments work?",
    a: "HandOnMe connects you with the seller through in-app chat. You agree on a price or swap, then meet in person to exchange the book and payment. We don’t process payments — you settle directly.",
  },
  {
    q: "How do I stay safe when meeting someone?",
    a: "Always meet in a public place. When you schedule a meetup in chat, HandOnMe suggests verified safe spots such as libraries, campuses, and cafés near you.",
  },
  {
    q: "What does the “Verified” badge mean?",
    a: "A verified badge shows a member has confirmed their email and, where applicable, their student ID. Verified sellers help keep the community trustworthy.",
  },
  {
    q: "I didn’t receive my verification code (OTP). What should I do?",
    a: "Check your spam folder first. On the verification screen you can tap “Resend Code” to get a fresh one. Codes expire after 10 minutes.",
  },
  {
    q: "How do I edit or delete one of my listings?",
    a: "Go to your Dashboard → My Listings. Use “Edit” to update details or “Delete” to remove a listing. You’ll be asked to confirm before anything is deleted.",
  },
  {
    q: "Can I search for a specific book or subject?",
    a: "Yes. Use the Browse Books page to search by title, author, or subject, and narrow results with filters for condition, exchange type, and price.",
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-[820px] px-5 py-12 md:px-8">
      <div className="text-center">
        <div className="mb-3 text-5xl">💬</div>
        <h1 className="font-display text-3xl font-extrabold text-dark">
          Help &amp; FAQ
        </h1>
        <p className="mx-auto mt-2 max-w-[520px] text-sm text-muted">
          Everything you need to know about buying, swapping, and listing books
          on HandOnMe. Can&apos;t find your answer? Reach out from any chat.
        </p>
      </div>

      <div className="mt-10 space-y-3">
        {faqs.map((item) => (
          <details
            key={item.q}
            className="group rounded-[14px] border border-mint-dark bg-white p-5 shadow-card [&_summary]:cursor-pointer"
          >
            <summary className="flex list-none items-center justify-between gap-4 font-semibold text-dark marker:content-['']">
              <span>{item.q}</span>
              <span className="text-forest transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-10 rounded-[14px] bg-mint p-6 text-center">
        <div className="font-display text-lg font-bold text-dark">
          Still need a hand?
        </div>
        <p className="mt-1 text-sm text-muted">
          Browse books or start a conversation with a seller — we&apos;re a
          friendly community.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/search"
            className="rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
          >
            Browse Books
          </Link>
          <Link
            href="/dashboard"
            className="rounded-full border-2 border-forest px-5 py-2.5 text-sm font-semibold text-forest hover:bg-white"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

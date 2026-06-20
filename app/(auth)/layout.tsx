import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-12">
      <Link
        href="/"
        className="mb-6 flex items-center justify-center gap-2 text-xl font-bold text-forest-deep"
      >
        <span aria-hidden>📚</span>
        <span>HandOnMe</span>
      </Link>
      {children}
    </div>
  );
}

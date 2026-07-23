"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import Badge from "@/components/ui/Badge";
import { getInitials, cn } from "@/lib/utils";

// Grouped into small labelled sections so the menu is easier to scan
// (Miller's Law — chunking related items rather than one long list).
const sections = [
  {
    title: "Overview",
    items: [
      { icon: "📊", label: "Overview", href: "/dashboard" },
      { icon: "📚", label: "My Listings", href: "/dashboard#my-listings" },
    ],
  },
  {
    title: "Activity",
    items: [
      { icon: "🤝", label: "Exchange History", href: "/dashboard/exchanges" },
      { icon: "💬", label: "Messages", href: "/chat" },
      { icon: "❤️", label: "Wishlist", href: "/dashboard/wishlist" },
    ],
  },
  {
    title: "Account",
    items: [
      { icon: "✅", label: "Verification", href: "/dashboard/verification" },
      { icon: "📍", label: "Safe Spots", href: "/dashboard/safe-spots" },
      { icon: "⚙️", label: "Settings", href: "/dashboard/settings" },
    ],
  },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);

  const isActive = (href: string) => {
    const base = href.split("#")[0];
    if (base === "/dashboard") return pathname === "/dashboard";
    return pathname === base || pathname.startsWith(base + "/");
  };

  return (
    <aside className="border-r border-mint-dark bg-white px-5 py-7">
      <div className="mb-5 border-b border-mint-dark pb-6 text-center">
        <div className="mx-auto mb-3 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-forest text-[28px] font-bold text-white">
          {getInitials(user?.name)}
        </div>
        <div className="font-display text-base font-bold text-dark">
          {user?.name ?? "Your account"}
        </div>
        {user?.verificationBadge && user.verificationBadge !== "None" ? (
          <div className="mt-1.5">
            <Badge variant="verified">✓ {user.verificationBadge} Verified</Badge>
          </div>
        ) : (
          <div className="mt-1.5">
            <Badge variant="outline">Unverified</Badge>
          </div>
        )}
        {user?.createdAt && (
          <div className="mt-2 text-xs text-muted">
            Member since{" "}
            {new Date(user.createdAt).toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            })}
          </div>
        )}
      </div>
      <nav className="space-y-5">
        {sections.map((section, i) => (
          <div
            key={section.title}
            className={cn(i > 0 && "border-t border-mint-dark pt-5")}
          >
            <div className="mb-1.5 px-4 text-[11px] font-bold uppercase tracking-wide text-muted">
              {section.title}
            </div>
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-[10px] px-4 py-2.5 text-sm font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-forest text-white"
                      : "text-mid hover:bg-mint hover:text-forest"
                  )}
                >
                  <span>{item.icon}</span> {item.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}

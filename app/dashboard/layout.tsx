"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { initialized, getMe } = useAuthStore();

  // Auth guard shared by all dashboard sub-pages.
  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    if (!initialized) getMe().catch(() => router.replace("/login"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid min-h-[calc(100vh-68px)] md:grid-cols-[260px_1fr]">
      <DashboardSidebar />
      <main className="bg-cream p-6 md:p-9">{children}</main>
    </div>
  );
}

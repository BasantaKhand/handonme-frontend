import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import RouteProgress from "@/components/ui/RouteProgress";
import HelpButton from "@/components/layout/HelpButton";

export const metadata: Metadata = {
  title: "HandOnMe — Book Exchange Marketplace",
  description:
    "Buy, swap, and pass on the books you love. A friendly marketplace for book lovers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-cream text-dark">
        <RouteProgress />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <HelpButton />
        <Toaster
          position="top-right"
          toastOptions={{
            style: { borderRadius: "12px", background: "#0d3d20", color: "#e8f5ee" },
          }}
        />
      </body>
    </html>
  );
}

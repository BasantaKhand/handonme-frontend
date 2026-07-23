"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * A thin animated progress bar pinned to the very top of the page. It briefly
 * animates on every route (pathname) change to signal navigation is happening.
 * Uses only usePathname so it needs no Suspense boundary.
 */
export default function RouteProgress() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [width, setWidth] = useState(0);
  const first = useRef(true);

  useEffect(() => {
    // Skip the very first mount (initial page load, not a navigation).
    if (first.current) {
      first.current = false;
      return;
    }

    setVisible(true);
    setWidth(12);
    const t1 = setTimeout(() => setWidth(65), 80);
    const t2 = setTimeout(() => setWidth(88), 250);
    const t3 = setTimeout(() => setWidth(100), 450);
    const t4 = setTimeout(() => {
      setVisible(false);
      setWidth(0);
    }, 750);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [pathname]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]"
    >
      <div
        className="h-full bg-forest transition-[width,opacity] duration-200 ease-out"
        style={{
          width: `${width}%`,
          opacity: visible ? 1 : 0,
          boxShadow: "0 0 8px rgba(27,107,58,0.6)",
        }}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { Info } from "lucide-react";

/**
 * A small info icon that reveals explanatory text on hover/focus. Used to
 * explain form options (e.g. Condition, Exchange Type) without cluttering the UI.
 */
export default function InfoTooltip({ text }: { text: string }) {
  const [show, setShow] = useState(false);

  return (
    <span className="relative inline-flex align-middle">
      <button
        type="button"
        aria-label={text}
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onFocus={() => setShow(true)}
        onBlur={() => setShow(false)}
        className="text-muted transition-colors hover:text-forest focus:text-forest focus:outline-none"
      >
        <Info size={14} />
      </button>
      {show && (
        <span
          role="tooltip"
          className="ux-tooltip absolute bottom-full left-1/2 z-50 mb-2 w-52 -translate-x-1/2 rounded-lg bg-forest-deep px-3 py-2 text-xs font-normal leading-snug text-mint shadow-card-lg"
        >
          {text}
        </span>
      )}
    </span>
  );
}

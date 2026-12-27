"use client";

import { useState } from "react";

export type AccordionItem = { q: string; a: string };

/**
 * FAQ accordion. First item open by default. Rows divided by hairlines,
 * chevron rotates when open. Client component (local open/close state).
 */
export function Accordion({ items }: { items: AccordionItem[] }) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="border-t border-[var(--color-line)]">
      {items.map((item: AccordionItem, i: number) => {
        const isOpen = openIndex === i;
        return (
          <div key={i} className="border-b border-[var(--color-line)]">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-[18px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-sage-dark)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-cream)]"
            >
              <span className="text-[17px] font-semibold text-[var(--color-graphite)]">
                {item.q}
              </span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className={`shrink-0 text-[var(--color-ink-faint)] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              >
                <path
                  d="M6 9l6 6 6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            {isOpen ? (
              <p className="prose pb-[18px] text-[15px] leading-[1.65] text-[var(--color-ink-muted)]">
                {item.a}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

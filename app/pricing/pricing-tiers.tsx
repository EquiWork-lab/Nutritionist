"use client";

import { useState } from "react";

export type Tier = {
  id: string;
  name: string;
  priceMinor: number;
  price: string;
  period?: string;
  desc?: string;
  recurring: boolean;
  features: string[];
  highlight?: boolean;
};

export function PricingTiers({
  products,
  buyLabel,
  buyingLabel,
  errorLabel,
  recommendedLabel,
}: {
  products: Tier[];
  buyLabel: string;
  buyingLabel: string;
  errorLabel: string;
  recommendedLabel: string;
}) {
  const [loading, setLoading] = useState<string | null>(null);

  async function buy(p: Tier): Promise<void> {
    setLoading(p.id);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: p.id,
          priceMinor: p.priceMinor,
          currency: "BYN",
          description: p.name,
          recurring: p.recurring,
        }),
      });
      const data = await res.json();
      if (data.redirectUrl) window.location.href = data.redirectUrl;
      else alert(data.error ?? errorLabel);
    } finally {
      setLoading(null);
    }
  }

  const ctaBase =
    "mt-auto inline-flex w-full items-center justify-center rounded-[var(--radius-pill)] px-[26px] py-[14px] text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-sage-dark)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-cream)] disabled:opacity-50";
  const ctaAccent =
    "bg-[var(--color-wine)] text-[var(--color-cream)] hover:bg-[var(--color-wine-dark)]";
  const ctaOutline =
    "border border-[var(--color-line-strong)] bg-[var(--color-cream-raised)] text-[var(--color-graphite)] hover:border-[var(--color-graphite)]";

  return (
    <div className="mt-12 grid items-stretch gap-7 md:grid-cols-3">
      {products.map((p: Tier) => {
        const featured = p.highlight === true;
        return (
          <div
            key={p.id}
            className={`flex h-full flex-col rounded-[var(--radius-lg)] border bg-[var(--color-cream-raised)] p-8 transition duration-200 ${
              featured
                ? "border-[var(--color-wine)] shadow-[var(--shadow-lift)] md:scale-[1.02]"
                : "border-[var(--color-line)] shadow-[var(--shadow-soft)]"
            }`}
          >
            {featured ? (
              <span className="mb-4 inline-block w-fit rounded-[var(--radius-pill)] bg-[var(--color-wine)] px-3 py-[5px] text-[12px] font-semibold text-[var(--color-wine-tint)]">
                {recommendedLabel}
              </span>
            ) : null}

            <h3 className="font-[var(--font-display)] text-[24px] font-medium leading-tight text-[var(--color-graphite)]">
              {p.name}
            </h3>

            <div className="tabular mt-3.5 text-[36px] font-semibold leading-none text-[var(--color-graphite)]">
              {p.price}
            </div>
            {p.period ? (
              <div className="mt-1 text-[13px] text-[var(--color-ink-faint)]">{p.period}</div>
            ) : null}

            {p.desc ? (
              <p className="mt-4 text-[15px] leading-[1.55] text-[var(--color-ink-muted)]">
                {p.desc}
              </p>
            ) : null}

            <ul className="mt-5 mb-7 flex flex-col gap-2.5">
              {p.features.map((f: string) => (
                <li key={f} className="flex items-start gap-2.5 text-[14px] text-[var(--color-graphite)]">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[var(--color-sage)]"
                  >
                    <path
                      d="M5 12.5l4.2 4.2L19 7"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="leading-[1.5]">{f}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={() => buy(p)}
              disabled={loading === p.id}
              className={`${ctaBase} ${featured ? ctaAccent : ctaOutline}`}
            >
              {loading === p.id ? buyingLabel : buyLabel}
            </button>
          </div>
        );
      })}
    </div>
  );
}

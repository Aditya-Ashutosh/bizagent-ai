"use client";

import { useState } from "react";
import { Check } from "lucide-react";

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: 29,
    features: ["1 agent", "500 conversations / mo", "1 knowledge base", "Email support"],
  },
  {
    id: "growth",
    name: "Growth",
    price: 49,
    popular: true,
    features: ["1 agent", "2,500 conversations / mo", "Unlimited knowledge base", "Human handover", "Priority support"],
  },
  {
    id: "pro",
    name: "Pro",
    price: 79,
    features: ["3 agents", "Unlimited conversations", "Unlimited knowledge base", "Human handover", "Analytics export", "Priority support"],
  },
];

export default function BillingPage() {
  const [message, setMessage] = useState("");

  async function subscribe(plan: string) {
    setMessage("");
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();
    if (data.stubbed) {
      setMessage(
        `Stripe isn't connected yet in this environment. Add STRIPE_SECRET_KEY to your .env and wire up /api/billing/checkout to go live with the ${plan} plan.`
      );
    }
  }

  return (
    <div className="p-8 max-w-4xl">
      <header className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-ink">Billing</h1>
        <p className="text-slate-450 text-sm mt-1">Pick the plan that fits how much support volume you handle.</p>
      </header>

      {message && (
        <div className="mb-6 text-sm text-amber-700 bg-amber-400/10 border border-amber-400/30 rounded-lg px-4 py-3">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PLANS.map((p) => (
          <div
            key={p.id}
            className={`relative bg-white rounded-xl2 border p-6 flex flex-col ${
              p.popular ? "border-indigo-500 shadow-panel" : "border-black/5 shadow-soft"
            }`}
          >
            {p.popular && (
              <span className="absolute -top-3 left-6 text-[11px] font-medium bg-indigo-600 text-white px-2.5 py-1 rounded-full">
                Most popular
              </span>
            )}
            <p className="font-display text-lg font-semibold text-ink">{p.name}</p>
            <p className="mt-2 mb-5">
              <span className="text-3xl font-display font-semibold text-ink">${p.price}</span>
              <span className="text-slate-450 text-sm">/month</span>
            </p>
            <ul className="space-y-2.5 mb-6 flex-1">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-ink/80">
                  <Check size={15} className="text-mint mt-0.5 shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => subscribe(p.id)}
              className={`text-sm font-medium py-2.5 rounded-lg transition-colors ${
                p.popular
                  ? "bg-indigo-600 text-white hover:bg-indigo-700"
                  : "border border-black/10 text-ink hover:border-black/20"
              }`}
            >
              Choose {p.name}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

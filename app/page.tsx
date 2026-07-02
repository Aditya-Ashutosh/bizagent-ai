import Link from "next/link";
import { ArrowRight, Upload, Palette, Code2, BarChart3, UserCog, Clock } from "lucide-react";
import ChatWidget from "@/components/ChatWidget";

const STEPS = [
  { n: "01", title: "Upload your knowledge", body: "Drop in FAQs, policies, and product docs — PDFs or plain text, no formatting required.", icon: Upload },
  { n: "02", title: "Shape its voice", body: "Name it, pick a tone and color, write a welcome line. It should sound like you.", icon: Palette },
  { n: "03", title: "Paste one script tag", body: "Works on any site — Webflow, Shopify, WordPress, a hand-rolled HTML page.", icon: Code2 },
];

const FEATURES = [
  { title: "Answers from your data, not the internet", body: "Every reply is grounded in what you uploaded. If it doesn't know, it says so — and offers to bring in a person.", icon: UserCog },
  { title: "Live at 2am on a Sunday", body: "No queue, no time zone. The same agent that answers at noon answers at midnight.", icon: Clock },
  { title: "See what's actually happening", body: "Every conversation, resolution rate, and escalation logged in one dashboard.", icon: BarChart3 },
];

export default function LandingPage() {
  return (
    <div className="bg-paper">
      {/* Nav */}
      <header className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-ink font-bold text-sm">
            B
          </div>
          <span className="font-display font-semibold text-ink">BizAgent AI</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/login" className="text-sm font-medium text-ink/70 hover:text-ink hidden sm:block">
            Log in
          </Link>
          <Link
            href="/signup"
            className="text-sm font-medium text-white bg-ink px-4 py-2 rounded-lg hover:bg-ink/90 transition-colors"
          >
            Start free
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-10 pb-28 grid lg:grid-cols-2 gap-12 items-center">
        <div className="animate-fade-up">
          <p className="text-xs font-medium tracking-[0.14em] text-indigo-600 uppercase mb-5">
            Support that never clocks out
          </p>
          <h1 className="font-display text-[2.75rem] leading-[1.08] font-medium text-ink mb-6">
            Add a support agent to your site that actually knows your business.
          </h1>
          <p className="text-ink/60 text-lg leading-relaxed mb-8 max-w-md">
            Upload your FAQs and policies, drop in one line of code, and let it handle the questions
            that come in at every hour you're not watching the inbox.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/signup"
              className="flex items-center gap-2 text-sm font-medium text-white bg-indigo-600 px-5 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Build your agent <ArrowRight size={15} />
            </Link>
            <span className="text-xs text-ink/40">No credit card to start</span>
          </div>

          <div className="flex items-center gap-6 mt-14 pt-8 border-t border-black/10">
            {[["$29", "starting price"], ["<5 min", "to install"], ["24/7", "coverage"]].map(([big, small]) => (
              <div key={small}>
                <p className="font-display text-2xl font-semibold text-ink">{big}</p>
                <p className="text-xs text-ink/50">{small}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Signature element: the product itself, live, as a widget pinned in a browser-chrome frame */}
        <div className="relative animate-fade-up [animation-delay:150ms]">
          <div className="absolute -inset-6 bg-gradient-to-br from-indigo-100 via-amber-400/10 to-transparent rounded-[2rem] -z-10" />
          <div className="rounded-2xl border border-black/10 bg-white shadow-panel overflow-hidden">
            <div className="flex items-center gap-1.5 px-4 py-3 bg-black/[0.03] border-b border-black/5">
              <span className="w-2.5 h-2.5 rounded-full bg-coral/60" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-mint/60" />
              <span className="ml-3 text-[11px] text-ink/40 font-mono">milkandbean.example</span>
            </div>
            <div className="h-[520px] relative bg-[repeating-linear-gradient(135deg,#F4F3EE_0,#F4F3EE_10px,#EFEEE7_10px,#EFEEE7_20px)]">
              <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
                <p className="text-ink/25 text-sm font-display italic">— this could be your site —</p>
              </div>
              <ChatWidget agentPublicId="demo" startOpen />
            </div>
          </div>
          <p className="text-center text-xs text-ink/40 mt-4">
            ↑ Live agent, real data. Ask it about hours, oat milk, or rewards.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="max-w-6xl mx-auto px-6 pb-28">
        <h2 className="font-display text-2xl font-medium text-ink mb-2">Three steps, then it's running</h2>
        <p className="text-ink/50 mb-10">No integration work, no engineering ticket.</p>
        <div className="grid md:grid-cols-3 gap-6">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.n} className="bg-white rounded-xl2 border border-black/5 p-6 shadow-soft">
                <div className="flex items-center justify-between mb-5">
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
                    <Icon size={18} color="#4B3FC7" />
                  </div>
                  <span className="font-display text-ink/15 text-3xl font-semibold">{s.n}</span>
                </div>
                <p className="font-medium text-ink mb-1.5">{s.title}</p>
                <p className="text-sm text-ink/55 leading-relaxed">{s.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section className="bg-ink py-28">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="font-display text-2xl font-medium text-white mb-10">
            Built for the questions that actually come in
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title}>
                  <Icon size={20} color="#F5A623" className="mb-4" />
                  <p className="font-medium text-white mb-2">{f.title}</p>
                  <p className="text-sm text-white/50 leading-relaxed">{f.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="max-w-6xl mx-auto px-6 py-28 text-center">
        <h2 className="font-display text-3xl font-medium text-ink mb-4">
          Plans from $29/month
        </h2>
        <p className="text-ink/55 mb-8 max-w-md mx-auto">
          Every plan includes the full widget, dashboard, and knowledge base. Higher tiers add
          volume and human handover.
        </p>
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 text-sm font-medium text-white bg-indigo-600 px-6 py-3.5 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Start building your agent <ArrowRight size={15} />
        </Link>
      </section>

      <footer className="border-t border-black/10 py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-xs text-ink/40">
          <span>© {new Date().getFullYear()} BizAgent AI</span>
          <span>Built with Claude</span>
        </div>
      </footer>
    </div>
  );
}

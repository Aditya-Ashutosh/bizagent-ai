"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import ChatWidget from "@/components/ChatWidget";

export default function InstallPage() {
  const [agent, setAgent] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
    fetch("/api/agent")
      .then((r) => r.json())
      .then((d) => setAgent(d.agent));
  }, []);

  if (!agent) return <div className="p-8 text-slate-450 text-sm">Loading…</div>;

  const snippet = `<script
  src="${origin}/widget.js"
  data-agent-id="${agent.public_id}"
  data-base-url="${origin}"
  async
></script>`;

  function copy() {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="p-8 max-w-3xl">
      <header className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-ink">Install your widget</h1>
        <p className="text-slate-450 text-sm mt-1">
          Paste this one line before the closing <code className="text-xs bg-black/5 px-1 py-0.5 rounded">&lt;/body&gt;</code> tag of any page you want the chat bubble on.
        </p>
      </header>

      <div className="bg-ink rounded-xl2 relative">
        <button
          onClick={copy}
          className="absolute top-4 right-4 flex items-center gap-1.5 text-xs text-white/70 hover:text-white bg-white/10 px-2.5 py-1.5 rounded-md transition-colors"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Copied" : "Copy"}
        </button>
        <pre className="font-mono text-[13px] text-mint p-6 overflow-x-auto whitespace-pre-wrap">
{snippet}
        </pre>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-6">
        {[
          { title: "1. Copy the snippet", body: "Grab the script tag above — it's already wired to your agent." },
          { title: "2. Paste it in your site", body: "Add it to your HTML template, WordPress footer, Shopify theme, or CMS custom code block." },
          { title: "3. You're live", body: "The bubble appears in the corner immediately — no rebuild or redeploy needed." },
        ].map((s) => (
          <div key={s.title} className="bg-white rounded-xl border border-black/5 p-4">
            <p className="text-sm font-medium text-ink mb-1">{s.title}</p>
            <p className="text-xs text-slate-450 leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>

      <p className="text-sm font-medium text-ink mt-10 mb-3">Try it — this is exactly what your visitors will see</p>
      <ChatWidget
        agentPublicId={agent.public_id}
        name={agent.name}
        welcomeMessage={agent.welcome_message}
        color={agent.primary_color}
        emoji={agent.avatar_emoji}
        quickReplies={typeof agent.quick_replies === "string" ? JSON.parse(agent.quick_replies) : agent.quick_replies}
      />
    </div>
  );
}

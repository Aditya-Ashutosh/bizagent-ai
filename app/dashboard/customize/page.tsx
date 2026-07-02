"use client";

import { useEffect, useState } from "react";
import ChatWidget from "@/components/ChatWidget";
import { Check } from "lucide-react";

const TONES = ["friendly", "professional", "casual", "empathetic", "concise"];
const COLORS = ["#4B3FC7", "#F5A623", "#34C79A", "#E8604C", "#14171F", "#0EA5E9"];
const EMOJIS = ["💬", "🤖", "✨", "🛟", "👋", "🧑‍💼"];

export default function CustomizePage() {
  const [agent, setAgent] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [quickReplyInput, setQuickReplyInput] = useState("");

  useEffect(() => {
    fetch("/api/agent")
      .then((r) => r.json())
      .then((d) => setAgent(d.agent));
  }, []);

  function update(field: string, value: any) {
    setAgent((a: any) => ({ ...a, [field]: value }));
  }

  async function save() {
    setSaving(true);
    const quickReplies =
      typeof agent.quick_replies === "string"
        ? JSON.parse(agent.quick_replies)
        : agent.quick_replies;

    await fetch("/api/agent", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...agent, quick_replies: quickReplies }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (!agent) {
    return <div className="p-8 text-slate-450 text-sm">Loading…</div>;
  }

  const quickReplies: string[] =
    typeof agent.quick_replies === "string"
      ? JSON.parse(agent.quick_replies || "[]")
      : agent.quick_replies || [];

  return (
    <div className="p-8 grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8 max-w-6xl">
      <div>
        <header className="mb-8">
          <h1 className="font-display text-2xl font-semibold text-ink">Customize agent</h1>
          <p className="text-slate-450 text-sm mt-1">
            Changes appear in the live preview instantly. Save to publish them to your website.
          </p>
        </header>

        <div className="bg-white rounded-xl2 border border-black/5 shadow-soft p-6 space-y-6">
          <div>
            <label className="text-sm font-medium text-ink block mb-2">Agent name</label>
            <input
              value={agent.name}
              onChange={(e) => update("name", e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-black/10 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-ink block mb-2">Welcome message</label>
            <textarea
              value={agent.welcome_message}
              onChange={(e) => update("welcome_message", e.target.value)}
              rows={2}
              className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-black/10 outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-ink block mb-2">Tone of voice</label>
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => (
                <button
                  key={t}
                  onClick={() => update("tone", t)}
                  className={`text-xs px-3.5 py-1.5 rounded-full border capitalize transition-colors ${
                    agent.tone === t
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "border-black/10 text-ink/70 hover:border-black/20"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-ink block mb-2">Widget color</label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => update("primary_color", c)}
                  aria-label={`Choose color ${c}`}
                  className="w-8 h-8 rounded-full flex items-center justify-center ring-offset-2"
                  style={{ background: c, boxShadow: agent.primary_color === c ? `0 0 0 2px ${c}` : "" }}
                >
                  {agent.primary_color === c && <Check size={14} color="white" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-ink block mb-2">Avatar</label>
            <div className="flex gap-2">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => update("avatar_emoji", e)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-lg border ${
                    agent.avatar_emoji === e ? "border-indigo-500 bg-indigo-50" : "border-black/10"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-ink block mb-2">Quick reply suggestions</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {quickReplies.map((q, i) => (
                <span
                  key={i}
                  className="text-xs px-3 py-1.5 rounded-full bg-paper border border-black/10 flex items-center gap-1.5"
                >
                  {q}
                  <button
                    onClick={() => update("quick_replies", quickReplies.filter((_, idx) => idx !== i))}
                    className="text-slate-450 hover:text-coral"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={quickReplyInput}
                onChange={(e) => setQuickReplyInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && quickReplyInput.trim()) {
                    update("quick_replies", [...quickReplies, quickReplyInput.trim()]);
                    setQuickReplyInput("");
                  }
                }}
                placeholder="e.g. 'Track my order' — press Enter"
                className="flex-1 text-sm px-3.5 py-2.5 rounded-lg border border-black/10 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <p className="text-sm font-medium text-ink">Human handover</p>
              <p className="text-xs text-slate-450">Let the agent offer to loop in your team when it's unsure.</p>
            </div>
            <button
              onClick={() => update("handover_enabled", agent.handover_enabled ? 0 : 1)}
              className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                agent.handover_enabled ? "bg-indigo-600" : "bg-black/15"
              }`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                  agent.handover_enabled ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <button
            onClick={save}
            disabled={saving}
            className="w-full text-sm font-medium text-white bg-indigo-600 px-4 py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-60"
          >
            {saved ? "Saved ✓" : saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-ink mb-3">Live preview</p>
        <div className="h-[600px] rounded-2xl overflow-hidden shadow-panel sticky top-8">
          <ChatWidget
            key={JSON.stringify(agent)}
            agentPublicId={agent.public_id}
            name={agent.name}
            welcomeMessage={agent.welcome_message}
            color={agent.primary_color}
            emoji={agent.avatar_emoji}
            quickReplies={quickReplies}
            embedded
          />
        </div>
      </div>
    </div>
  );
}

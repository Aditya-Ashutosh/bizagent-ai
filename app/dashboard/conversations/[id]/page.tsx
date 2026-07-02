"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, UserCog } from "lucide-react";
import Link from "next/link";
import clsx from "clsx";

export default function ConversationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [data, setData] = useState<any>(null);

  async function load() {
    const res = await fetch(`/api/conversations/${params.id}`);
    if (res.ok) setData(await res.json());
  }

  useEffect(() => {
    load();
  }, [params.id]);

  async function setStatus(status: string) {
    await fetch(`/api/conversations/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  if (!data) return <div className="p-8 text-slate-450 text-sm">Loading…</div>;

  const { conversation, messages } = data;

  return (
    <div className="p-8 max-w-3xl">
      <Link href="/dashboard/conversations" className="flex items-center gap-1.5 text-sm text-slate-450 hover:text-ink mb-6 w-fit">
        <ArrowLeft size={15} /> Back to conversations
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-xl font-semibold text-ink">
            Visitor {conversation.visitor_id.slice(-6)}
          </h1>
          <p className="text-xs text-slate-450 mt-1">
            Started {new Date(conversation.created_at).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setStatus("resolved")}
            className={clsx(
              "flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border transition-colors",
              conversation.resolved
                ? "bg-mint/15 text-mint border-mint/30"
                : "border-black/10 text-ink/70 hover:border-black/20"
            )}
          >
            <CheckCircle2 size={14} /> Mark resolved
          </button>
          <button
            onClick={() => setStatus("escalated")}
            className={clsx(
              "flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border transition-colors",
              conversation.escalated
                ? "bg-amber-400/15 text-amber-600 border-amber-400/30"
                : "border-black/10 text-ink/70 hover:border-black/20"
            )}
          >
            <UserCog size={14} /> Escalate
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl2 border border-black/5 shadow-soft p-6 space-y-4">
        {messages.map((m: any, i: number) => (
          <div key={i} className={clsx("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <div className={clsx("max-w-[75%]")}>
              <p className="text-[11px] text-slate-450 mb-1 px-1">
                {m.role === "user" ? "Visitor" : "Agent"} · {new Date(m.created_at).toLocaleTimeString()}
              </p>
              <div
                className={clsx(
                  "rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                  m.role === "user"
                    ? "bg-indigo-600 text-white rounded-br-sm"
                    : "bg-paper text-ink rounded-bl-sm border border-black/5"
                )}
              >
                {m.content}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

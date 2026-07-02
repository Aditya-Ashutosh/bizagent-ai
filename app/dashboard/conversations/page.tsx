"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquareOff, UserCog, CheckCircle2 } from "lucide-react";

export default function ConversationsPage() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/conversations")
      .then((r) => r.json())
      .then((d) => {
        setConversations(d.conversations || []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="p-8 max-w-5xl">
      <header className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-ink">Conversations</h1>
        <p className="text-slate-450 text-sm mt-1">Every chat your agent has had with a visitor.</p>
      </header>

      <div className="bg-white rounded-xl2 border border-black/5 shadow-soft overflow-hidden">
        {loading ? (
          <div className="px-6 py-14 text-center text-sm text-slate-450">Loading…</div>
        ) : conversations.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <MessageSquareOff className="mx-auto mb-3 text-slate-450" size={28} />
            <p className="text-ink font-medium mb-1">No conversations yet</p>
            <p className="text-sm text-slate-450">
              Install your widget and this page will fill up automatically.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-black/5">
            {conversations.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/dashboard/conversations/${c.id}`}
                  className="flex items-center justify-between px-6 py-4 hover:bg-paper transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-ink">Visitor {c.visitor_id.slice(-6)}</p>
                      {c.escalated ? (
                        <span className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-600 font-medium">
                          <UserCog size={11} /> Needs attention
                        </span>
                      ) : c.resolved ? (
                        <span className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-mint/15 text-mint font-medium">
                          <CheckCircle2 size={11} /> Resolved
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-slate-450 truncate max-w-lg mt-0.5">
                      {c.last_message || "No messages"}
                    </p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-xs text-slate-450">{new Date(c.last_message_at).toLocaleString()}</p>
                    <p className="text-[11px] text-slate-450 mt-0.5">{c.message_count} messages</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

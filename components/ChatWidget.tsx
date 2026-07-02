"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, MessageCircle, X, Sparkles } from "lucide-react";
import clsx from "clsx";

type Msg = { role: "user" | "assistant"; content: string; pending?: boolean };

export default function ChatWidget({
  agentPublicId,
  name = "Support Agent",
  welcomeMessage = "Hi there! How can I help you today?",
  color = "#4B3FC7",
  emoji = "💬",
  quickReplies = [] as string[],
  startOpen = false,
  embedded = false, // true = fills its container (dashboard preview), false = floating bubble
}: {
  agentPublicId: string;
  name?: string;
  welcomeMessage?: string;
  color?: string;
  emoji?: string;
  quickReplies?: string[];
  startOpen?: boolean;
  embedded?: boolean;
}) {
  const [open, setOpen] = useState(startOpen);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: welcomeMessage },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [visitorId] = useState(
    () => "visitor_" + Math.random().toString(36).slice(2, 12)
  );
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([{ role: "assistant", content: welcomeMessage }]);
  }, [welcomeMessage]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content }]);
    setTyping(true);

    try {
      const res = await fetch("/api/public/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentPublicId,
          message: content,
          visitorId,
          conversationId,
        }),
      });
      const data = await res.json();
      setConversationId(data.conversationId);
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setTyping(false);
    }
  }

  const panel = (
    <motion.div
      initial={embedded ? false : { opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      className={clsx(
        "flex flex-col bg-white overflow-hidden",
        embedded
          ? "h-full w-full rounded-2xl border border-black/5"
          : "fixed bottom-24 right-6 z-50 w-[380px] h-[560px] rounded-2xl shadow-panel border border-black/5"
      )}
    >
      {/* Header */}
      <div
        className="px-5 py-4 flex items-center gap-3 text-white shrink-0"
        style={{ background: color }}
      >
        <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-lg">
          {emoji}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm leading-tight truncate">{name}</p>
          <p className="text-[11px] text-white/80 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-mint inline-block" /> Online now
          </p>
        </div>
        {!embedded && (
          <button
            onClick={() => setOpen(false)}
            aria-label="Close chat"
            className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-paper scrollbar-thin"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={clsx("flex", m.role === "user" ? "justify-end" : "justify-start")}
          >
            <div
              className={clsx(
                "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed",
                m.role === "user"
                  ? "text-white rounded-br-sm"
                  : "bg-white text-ink rounded-bl-sm border border-black/5"
              )}
              style={m.role === "user" ? { background: color } : {}}
            >
              {m.content}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="bg-white border border-black/5 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-450 animate-pulse-dot" />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-450 animate-pulse-dot [animation-delay:0.15s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-450 animate-pulse-dot [animation-delay:0.3s]" />
            </div>
          </div>
        )}
        {messages.length === 1 && quickReplies.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {quickReplies.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="text-xs px-3 py-1.5 rounded-full border border-black/10 bg-white hover:border-black/20 transition-colors text-ink/80"
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="p-3 border-t border-black/5 bg-white shrink-0">
        <div className="flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type your message…"
            className="flex-1 text-sm px-3.5 py-2.5 rounded-full border border-black/10 focus:border-indigo-500 outline-none bg-paper"
          />
          <button
            onClick={() => send()}
            aria-label="Send message"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0 transition-transform active:scale-90"
            style={{ background: color }}
          >
            <Send size={15} />
          </button>
        </div>
        <p className="text-center text-[10px] text-slate-450 mt-2 flex items-center justify-center gap-1">
          <Sparkles size={10} /> Powered by BizAgent AI
        </p>
      </div>
    </motion.div>
  );

  if (embedded) return panel;

  return (
    <>
      <AnimatePresence>{open && panel}</AnimatePresence>
      <motion.button
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        aria-label={open ? "Close chat" : "Open chat"}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-panel flex items-center justify-center text-white"
        style={{ background: color }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X size={22} />
            </motion.span>
          ) : (
            <motion.span key="c" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <MessageCircle size={22} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </>
  );
}

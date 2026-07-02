import { getCurrentUser } from "@/lib/auth";
import { getAgentByUserId, getAnalytics, listConversationsForAgent } from "@/lib/db";
import StatCard from "@/components/StatCard";
import { MessagesSquare, CheckCircle2, UserCog, TrendingUp } from "lucide-react";
import Link from "next/link";

export default async function OverviewPage() {
  const user = await getCurrentUser();
  const agent = getAgentByUserId(user!.id);
  const analytics = getAnalytics(agent.id);
  const recent = listConversationsForAgent(agent.id).slice(0, 5);

  return (
    <div className="p-8 max-w-6xl">
      <header className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-ink">
          Good to see you 👋
        </h1>
        <p className="text-slate-450 text-sm mt-1">
          Here's how <span className="font-medium text-ink">{agent.name}</span> is doing.
        </p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Conversations" value={analytics.totalConversations} icon={MessagesSquare} accent="#4B3FC7" />
        <StatCard label="Resolution rate" value={analytics.resolutionRate} suffix="%" icon={CheckCircle2} accent="#34C79A" />
        <StatCard label="Escalated to human" value={analytics.escalated} icon={UserCog} accent="#F5A623" />
        <StatCard label="Total messages" value={analytics.totalMessages} icon={TrendingUp} accent="#E8604C" />
      </div>

      <div className="bg-white rounded-xl2 border border-black/5 shadow-soft">
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/5">
          <h2 className="font-medium text-ink">Recent conversations</h2>
          <Link href="/dashboard/conversations" className="text-sm text-indigo-600 font-medium hover:underline">
            View all
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-ink font-medium mb-1">No conversations yet</p>
            <p className="text-sm text-slate-450 mb-4">
              Once your widget is live, visitor chats will show up here in real time.
            </p>
            <Link
              href="/dashboard/install"
              className="text-sm font-medium text-white bg-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors inline-block"
            >
              Install your widget
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-black/5">
            {recent.map((c: any) => (
              <li key={c.id}>
                <Link
                  href={`/dashboard/conversations/${c.id}`}
                  className="flex items-center justify-between px-6 py-4 hover:bg-paper transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">
                      Visitor {c.visitor_id.slice(-6)}
                    </p>
                    <p className="text-xs text-slate-450 truncate max-w-md">
                      {c.last_message || "No messages"}
                    </p>
                  </div>
                  <span className="text-xs text-slate-450 shrink-0 ml-4">
                    {new Date(c.last_message_at).toLocaleString()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

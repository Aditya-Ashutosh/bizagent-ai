import fs from "fs";
import path from "path";
import { nanoid } from "nanoid";

/**
 * DATA LAYER
 * -----------
 * This MVP persists to a single JSON file on disk (zero native dependencies,
 * so it runs anywhere Node runs with no build step). It is intentionally
 * NOT what you deploy to Vercel: Vercel's serverless functions have an
 * ephemeral, read-only-outside-/tmp filesystem, so nothing written here
 * would survive between requests in production.
 *
 * Every function below is a small, isolated unit whose job maps 1:1 onto a
 * Supabase table (see the comments above each section). When you're ready
 * to deploy, follow README.md > "Moving to Supabase" to swap the internals
 * of these functions for `supabase.from(...)` calls -- nothing outside this
 * file needs to change, because every route imports named functions from
 * here, never the storage shape directly.
 */

type Row = Record<string, any>;

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "bizagent.json");

type Store = {
  users: Row[];
  agents: Row[];
  kb_documents: Row[];
  conversations: Row[];
  messages: Row[];
};

function emptyStore(): Store {
  return { users: [], agents: [], kb_documents: [], conversations: [], messages: [] };
}

function load(): Store {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    const fresh = emptyStore();
    fs.writeFileSync(DATA_FILE, JSON.stringify(fresh, null, 2));
    return fresh;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return { ...emptyStore(), ...parsed };
  } catch {
    return emptyStore();
  }
}

let store = load();
let writeQueued = false;

function persist() {
  // Debounce writes within a tick so a burst of calls in one request only
  // touches disk once.
  if (writeQueued) return;
  writeQueued = true;
  queueMicrotask(() => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
    writeQueued = false;
  });
}

export function nowISO() {
  return new Date().toISOString();
}

// ---------- Users ----------
// Table shape: id, email (unique), password_hash, plan, created_at
export function createUser(email: string, passwordHash: string) {
  const id = "usr_" + nanoid(12);
  store.users.push({
    id,
    email: email.toLowerCase().trim(),
    password_hash: passwordHash,
    plan: "starter",
    created_at: nowISO(),
  });
  persist();
  return id;
}

export function getUserByEmail(email: string) {
  return store.users.find((u) => u.email === email.toLowerCase().trim()) || null;
}

export function getUserById(id: string) {
  return store.users.find((u) => u.id === id) || null;
}

// ---------- Agents ----------
// Table shape: id, public_id (unique), user_id, name, tone, welcome_message,
// primary_color, avatar_emoji, handover_enabled, quick_replies, created_at
export function createAgent(userId: string, name = "Support Agent") {
  const id = "agt_" + nanoid(12);
  const agent: Row = {
    id,
    public_id: nanoid(16),
    user_id: userId,
    name,
    tone: "friendly",
    welcome_message: "Hi there! How can I help you today?",
    primary_color: "#4B3FC7",
    avatar_emoji: "💬",
    handover_enabled: 1,
    quick_replies: "[]",
    created_at: nowISO(),
  };
  store.agents.push(agent);
  persist();
  return agent;
}

export function getAgentByUserId(userId: string) {
  return store.agents.find((a) => a.user_id === userId) || null;
}

export function getAgentById(id: string) {
  return store.agents.find((a) => a.id === id) || null;
}

export function getAgentByPublicId(publicId: string) {
  return store.agents.find((a) => a.public_id === publicId) || null;
}

export function updateAgent(id: string, fields: Record<string, any>) {
  const agent = store.agents.find((a) => a.id === id);
  if (!agent) return null;
  Object.assign(agent, fields);
  persist();
  return agent;
}

// ---------- Knowledge base ----------
// Table shape: id, agent_id, filename, content, char_count, source_type, created_at
export function addKbDocument(
  agentId: string,
  filename: string,
  content: string,
  sourceType = "text"
) {
  const id = "kb_" + nanoid(12);
  store.kb_documents.push({
    id,
    agent_id: agentId,
    filename,
    content,
    char_count: content.length,
    source_type: sourceType,
    created_at: nowISO(),
  });
  persist();
  return id;
}

export function listKbDocuments(agentId: string) {
  return store.kb_documents
    .filter((d) => d.agent_id === agentId)
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
    .map(({ id, filename, char_count, source_type, created_at }) => ({
      id,
      filename,
      char_count,
      source_type,
      created_at,
    }));
}

export function deleteKbDocument(id: string, agentId: string) {
  store.kb_documents = store.kb_documents.filter(
    (d) => !(d.id === id && d.agent_id === agentId)
  );
  persist();
}

export function getKbContentForAgent(agentId: string, maxChars = 14000) {
  const docs = store.kb_documents
    .filter((d) => d.agent_id === agentId)
    .sort((a, b) => (a.created_at > b.created_at ? 1 : -1));
  let combined = "";
  for (const d of docs) {
    const chunk = `\n\n--- Source: ${d.filename} ---\n${d.content}`;
    if (combined.length + chunk.length > maxChars) {
      combined += chunk.slice(0, Math.max(0, maxChars - combined.length));
      break;
    }
    combined += chunk;
  }
  return combined.trim();
}

// ---------- Conversations & messages ----------
// conversations: id, agent_id, visitor_id, status, resolved, escalated, created_at, last_message_at
// messages: id, conversation_id, role, content, created_at
export function createConversation(agentId: string, visitorId: string) {
  const id = "conv_" + nanoid(12);
  store.conversations.push({
    id,
    agent_id: agentId,
    visitor_id: visitorId,
    status: "open",
    resolved: 0,
    escalated: 0,
    created_at: nowISO(),
    last_message_at: nowISO(),
  });
  persist();
  return id;
}

export function getConversation(id: string) {
  return store.conversations.find((c) => c.id === id) || null;
}

export function listConversationsForAgent(agentId: string) {
  return store.conversations
    .filter((c) => c.agent_id === agentId)
    .map((c) => {
      const msgs = store.messages
        .filter((m) => m.conversation_id === c.id)
        .sort((a, b) => (a.created_at > b.created_at ? 1 : -1));
      return {
        ...c,
        last_message: msgs.length ? msgs[msgs.length - 1].content : null,
        message_count: msgs.length,
      } as Row;
    })
    .sort((a, b) => (a.last_message_at < b.last_message_at ? 1 : -1));
}

export function touchConversation(
  id: string,
  fields: Partial<{ status: string; resolved: number; escalated: number }> = {}
) {
  const convo = store.conversations.find((c) => c.id === id);
  if (!convo) return;
  Object.assign(convo, fields, { last_message_at: nowISO() });
  persist();
}

export function addMessage(
  conversationId: string,
  role: "user" | "assistant" | "system",
  content: string
) {
  const id = "msg_" + nanoid(12);
  store.messages.push({
    id,
    conversation_id: conversationId,
    role,
    content,
    created_at: nowISO(),
  });
  persist();
  return id;
}

export function listMessages(conversationId: string) {
  return store.messages
    .filter((m) => m.conversation_id === conversationId)
    .sort((a, b) => (a.created_at > b.created_at ? 1 : -1))
    .map(({ role, content, created_at }) => ({ role, content, created_at }));
}

// ---------- Analytics ----------
export function getAnalytics(agentId: string) {
  const conversations = store.conversations.filter((c) => c.agent_id === agentId);
  const totalConversations = conversations.length;
  const resolved = conversations.filter((c) => c.resolved).length;
  const escalated = conversations.filter((c) => c.escalated).length;
  const convoIds = new Set(conversations.map((c) => c.id));
  const totalMessages = store.messages.filter((m) => convoIds.has(m.conversation_id)).length;

  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const byDay: Record<string, number> = {};
  conversations
    .filter((c) => new Date(c.created_at).getTime() >= sevenDaysAgo)
    .forEach((c) => {
      const day = c.created_at.slice(0, 10);
      byDay[day] = (byDay[day] || 0) + 1;
    });
  const last7 = Object.entries(byDay)
    .map(([day, n]) => ({ day, n }))
    .sort((a, b) => (a.day > b.day ? 1 : -1));

  return {
    totalConversations,
    resolved,
    escalated,
    totalMessages,
    resolutionRate:
      totalConversations > 0 ? Math.round((resolved / totalConversations) * 100) : 0,
    last7,
  };
}

// ---------- Demo seed ----------
// Seeds a ready-to-chat demo agent (public_id: "demo") on first boot so the
// landing page's live widget works out of the box, with no setup required.
function seedDemoAgent() {
  if (store.agents.find((a) => a.public_id === "demo")) return;

  const userId = "usr_demo";
  if (!store.users.find((u) => u.id === userId)) {
    store.users.push({
      id: userId,
      email: "demo@bizagent.ai",
      password_hash: "not-a-real-login",
      plan: "starter",
      created_at: nowISO(),
    });
  }

  const agentId = "agt_demo";
  store.agents.push({
    id: agentId,
    public_id: "demo",
    user_id: userId,
    name: "Milo",
    tone: "friendly",
    welcome_message:
      "Hey! I'm Milo, Milk & Bean's support agent. Ask me about our hours, menu, or loyalty program 🐮☕",
    primary_color: "#4B3FC7",
    avatar_emoji: "☕",
    handover_enabled: 1,
    quick_replies: JSON.stringify([
      "What are your hours?",
      "Do you have oat milk?",
      "How does the rewards program work?",
    ]),
    created_at: nowISO(),
  });

  store.kb_documents.push({
    id: "kb_demo",
    agent_id: agentId,
    filename: "Milk & Bean FAQ",
    content: `Milk & Bean is a specialty coffee shop with two locations: Downtown (123 Main St, open 7am-6pm Mon-Fri, 8am-5pm weekends) and Riverside (45 River Rd, open 7am-4pm daily).

Menu highlights: drip coffee ($3.50), espresso drinks ($4-$6), cold brew ($4.75), seasonal lattes ($5.50), pastries baked fresh daily ($3-$5). We offer oat, almond, soy, and regular dairy milk at no extra charge.

Rewards program: Milk & Bean Perks is free to join in the app. Earn 1 point per dollar spent. 100 points = a free drink of your choice. Birthday month members get a free pastry.

Catering: We cater office meetings and events with coffee boxes (serves 10, $45) and pastry trays. 48 hours notice required. Email catering@milkandbean.example to book.

WiFi: Free WiFi at both locations, password posted at the counter.

Refunds: If we get your order wrong, tell a team member within the same visit and we'll remake it free or refund it, no receipt required.`,
    char_count: 0,
    source_type: "manual",
    created_at: nowISO(),
  });

  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
}

seedDemoAgent();

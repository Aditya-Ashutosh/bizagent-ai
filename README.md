# BizAgent AI — AI Customer Support Agent

An embeddable AI customer support widget businesses add to their website with one script
tag. It answers visitor questions from a knowledge base you upload, remembers the
conversation, and knows when to say "let me get a human" instead of guessing.

Built with **Next.js 14**, **Tailwind CSS**, **Framer Motion**, and the **Anthropic Claude API**.

---

## What's included (MVP scope from the PRD)

- **Admin dashboard** — upload PDFs/text as knowledge base, add manual FAQ entries,
  customize agent name/tone/color/welcome message/quick replies, view every conversation,
  analytics (conversation count, resolution rate, escalations, message volume), human
  handover toggle.
- **Website chat widget** — floating bubble with smooth open/close animation, typing
  indicator, quick reply chips, multi-turn memory. Two implementations that share one
  backend: a React version (`components/ChatWidget.tsx`, used inside the dashboard and
  landing page) and a **dependency-free vanilla JS version** (`public/widget.js`) — the
  one real customers actually embed on their site.
- **AI conversation engine** — `lib/claude.ts` calls the Anthropic Messages API with the
  business's knowledge base injected into the system prompt, instructed to answer only
  from that content and offer human handover when it can't.
- **One-line install** — the Install page in the dashboard generates a ready-to-paste
  `<script>` tag scoped to that business's agent.
- **Auth & billing** — email/password auth with hashed passwords and signed session
  cookies; a billing page with three pricing tiers wired to a clearly-documented Stripe
  stub (see "Going live" below).

A demo agent ("Milo," a fictional coffee shop) is seeded automatically so the landing
page's live widget works the moment you run the app — no setup required to see it work.

---

## Quick start

```bash
npm install
cp .env.example .env
# then add your Anthropic API key to .env (see below)
npm run dev
```

Open `http://localhost:3000`. The landing page has a live, working chat widget in the
hero — try asking it "what are your hours?"

To actually get AI replies (not the "not configured yet" fallback message), add your key
to `.env`:

```
ANTHROPIC_API_KEY=sk-ant-...
```

Get a key at [console.anthropic.com](https://console.anthropic.com). Without a key, every
part of the product still works — the chat just returns a friendly placeholder message
instead of a real answer, so you can demo the whole flow without spending anything.

### Try the full loop

1. Go to `/signup`, create a business account (this creates your agent automatically).
2. **Knowledge base** → upload a PDF or paste in a FAQ.
3. **Customize agent** → set its name, tone, color, welcome message. Watch the live
   preview update.
4. **Install** → copy the script tag.
5. Paste it into any HTML file, or open `public/widget.js`'s host page directly, and the
   bubble appears.
6. Chat with it, then check **Conversations** in the dashboard — it's logged in real time.

---

## Architecture

```
app/
  page.tsx                 landing page (live demo widget in hero)
  login/, signup/           auth pages
  dashboard/                 admin dashboard (protected by middleware.ts)
    page.tsx                 overview + analytics
    knowledge-base/           upload & manage KB sources
    customize/                agent personality/branding + live preview
    conversations/            chat history, resolve/escalate
    install/                  embed code generator
    billing/                  pricing tiers
  api/
    auth/                     signup, login, logout, session check
    agent/                    get/update the logged-in user's agent config
    kb/, kb/upload/           knowledge base CRUD + file parsing
    conversations/            dashboard conversation data
    public/agent/[agentId]/   CORS-open config endpoint the widget reads
    public/chat/              CORS-open chat endpoint — the AI engine itself
    billing/checkout/         stubbed Stripe entry point

lib/
  db.ts          data layer (see "Data layer" below)
  auth.ts         password hashing + session cookie helpers (Node runtime)
  auth-edge.ts    edge-runtime-safe JWT verification, used only by middleware.ts
  claude.ts       builds the system prompt and calls the Anthropic API
  kb.ts           PDF/text extraction for uploaded knowledge base files

components/
  ChatWidget.tsx  React chat widget (dashboard preview + landing demo)
  Sidebar.tsx     dashboard nav
  StatCard.tsx    analytics tiles

public/widget.js  the actual embeddable script — plain JS, zero dependencies,
                   ~9KB, calls the two /api/public/* routes above
```

### Data layer

`lib/db.ts` persists to a single JSON file at `data/bizagent.json` — no native
dependencies, no external account needed, runs anywhere Node runs. This is deliberate for
an MVP handover: you can clone this repo and have the whole product running in one
command with nothing to configure.

**This is not what you deploy to Vercel as-is.** Vercel's serverless functions have an
ephemeral, mostly read-only filesystem — anything written to disk during one request is
gone by the next. Every function in `lib/db.ts` is small and isolated on purpose (one
function per operation, never raw file access from outside this module), so swapping the
storage engine is a contained change. See "Moving to Supabase" below.

### AI conversation engine

`lib/claude.ts` takes the business's full knowledge base (concatenated, capped at ~14K
characters) and puts it directly in the system prompt alongside the agent's name and
tone. This "stuff the context window" approach is simple and works well up to a few
hundred KB of text — comfortably enough for most SMB FAQ/policy/product-info knowledge
bases. If a business's knowledge base grows past that, replace
`getKbContentForAgent()` with a real retrieval step (e.g. embeddings + a vector search
over chunks) — nothing else in the request path needs to change.

The system prompt explicitly instructs the model to answer only from the supplied
knowledge base and never invent prices, policies, or facts — see `buildSystemPrompt()`
for the exact wording.

---

## Going live: what to change for production

### 1. Moving to Supabase

Replace the internals of `lib/db.ts` with Supabase client calls. The table shapes are
already documented as comments above each section of that file — they map directly onto
Supabase tables:

```sql
create table users (
  id text primary key,
  email text unique not null,
  password_hash text not null,
  plan text not null default 'starter',
  created_at timestamptz not null default now()
);

create table agents (
  id text primary key,
  public_id text unique not null,
  user_id text references users(id),
  name text not null default 'Support Agent',
  tone text not null default 'friendly',
  welcome_message text not null default 'Hi there! How can I help you today?',
  primary_color text not null default '#4B3FC7',
  avatar_emoji text not null default '💬',
  handover_enabled boolean not null default true,
  quick_replies jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table kb_documents (
  id text primary key,
  agent_id text references agents(id),
  filename text not null,
  content text not null,
  char_count integer not null,
  source_type text not null default 'text',
  created_at timestamptz not null default now()
);

create table conversations (
  id text primary key,
  agent_id text references agents(id),
  visitor_id text not null,
  status text not null default 'open',
  resolved boolean not null default false,
  escalated boolean not null default false,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create table messages (
  id text primary key,
  conversation_id text references conversations(id),
  role text not null,
  content text not null,
  created_at timestamptz not null default now()
);
```

Every route in `app/api/**` imports named functions from `lib/db.ts` (`createUser`,
`getAgentByPublicId`, `addMessage`, etc.) — none of them touch the storage shape
directly, so once you've rewritten the ~20 functions in that file to call
`supabase.from(...)`, nothing else in the app changes. Swap Supabase Auth in for
`lib/auth.ts` at the same time if you want magic links / OAuth instead of the built-in
email+password flow.

Also move file storage (uploaded PDFs, if you want to keep the originals rather than just
their extracted text) to a Supabase Storage bucket.

### 2. Stripe billing

`app/api/billing/checkout/route.ts` is a documented stub. To go live:

1. `npm install stripe`
2. Create Products/Prices in the Stripe Dashboard for the three tiers ($29/$49/$79).
3. Replace the stub body with a real `stripe.checkout.sessions.create(...)` call and
   redirect to `session.url`.
4. Add `app/api/billing/webhook/route.ts` listening for `checkout.session.completed` and
   `customer.subscription.updated` to update the user's `plan` in the database.

### 3. Deploying

```bash
vercel deploy
```

Set `ANTHROPIC_API_KEY` and `JWT_SECRET` as environment variables in the Vercel project
settings (plus your Supabase and Stripe keys once wired up). Because the app now reads
from Supabase instead of the local JSON file, it's fully stateless and safe to run across
multiple serverless instances.

---

## Notes on scope

This is a deliberately tight MVP: one agent per account, English-only knowledge bases,
context-stuffing instead of vector search, and JSON-file storage swapped for Supabase at
deploy time. Everything above is real, working code — nothing is mocked in the UI beyond
the two integrations (Supabase, Stripe) that need your own account credentials to
activate.

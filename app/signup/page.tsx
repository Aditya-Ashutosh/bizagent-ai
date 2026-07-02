"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessName, email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Link href="/" className="flex items-center gap-2 justify-center mb-8">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-ink font-bold text-sm">
            B
          </div>
          <span className="font-display font-semibold text-white">BizAgent AI</span>
        </Link>

        <div className="bg-white rounded-xl2 p-7 shadow-panel">
          <h1 className="font-display text-xl font-semibold text-ink mb-1">Start free</h1>
          <p className="text-sm text-slate-450 mb-6">Your agent will be ready in under a minute.</p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-ink block mb-1.5">Business name</label>
              <input
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Acme Co."
                className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-black/10 outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-ink block mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-black/10 outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-ink block mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-black/10 outline-none focus:border-indigo-500"
              />
            </div>
            {error && <p className="text-sm text-coral">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full text-sm font-medium text-white bg-indigo-600 px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-60"
            >
              {loading ? "Creating your agent…" : "Create free account"}
            </button>
          </form>
        </div>
        <p className="text-center text-sm text-white/60 mt-5">
          Already have an account?{" "}
          <Link href="/login" className="text-white font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

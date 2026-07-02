"use client";

import { useEffect, useRef, useState } from "react";
import { Upload, FileText, Trash2, Plus, Loader2 } from "lucide-react";

type Doc = {
  id: string;
  filename: string;
  char_count: number;
  source_type: string;
  created_at: string;
};

export default function KnowledgeBasePage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [manualTitle, setManualTitle] = useState("");
  const [manualContent, setManualContent] = useState("");
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  async function load() {
    const res = await fetch("/api/kb");
    const data = await res.json();
    setDocs(data.docs || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/kb/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
      } else {
        setDocs(data.docs);
      }
    }
    setUploading(false);
    if (fileInput.current) fileInput.current.value = "";
  }

  async function addManual() {
    if (!manualContent.trim()) return;
    const res = await fetch("/api/kb", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: manualTitle || "Manual entry", content: manualContent }),
    });
    const data = await res.json();
    if (res.ok) {
      setDocs(data.docs);
      setManualTitle("");
      setManualContent("");
      setShowManual(false);
    } else {
      setError(data.error);
    }
  }

  async function remove(id: string) {
    const res = await fetch("/api/kb", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    setDocs(data.docs);
  }

  return (
    <div className="p-8 max-w-4xl">
      <header className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-ink">Knowledge base</h1>
        <p className="text-slate-450 text-sm mt-1">
          Upload your FAQs, policies, and product info. Your agent only answers from what's here.
        </p>
      </header>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="border-2 border-dashed border-black/15 rounded-xl2 bg-white p-10 text-center mb-4 hover:border-indigo-400 transition-colors"
      >
        <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center mx-auto mb-3">
          {uploading ? (
            <Loader2 className="animate-spin" size={20} color="#4B3FC7" />
          ) : (
            <Upload size={20} color="#4B3FC7" />
          )}
        </div>
        <p className="font-medium text-ink text-sm">
          Drag and drop a PDF or text file, or{" "}
          <button
            onClick={() => fileInput.current?.click()}
            className="text-indigo-600 underline underline-offset-2"
          >
            browse
          </button>
        </p>
        <p className="text-xs text-slate-450 mt-1">.pdf, .txt, .md — up to 10MB</p>
        <input
          ref={fileInput}
          type="file"
          accept=".pdf,.txt,.md,.csv"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {error && (
        <p className="text-sm text-coral bg-coral/10 border border-coral/20 rounded-lg px-4 py-2 mb-4">
          {error}
        </p>
      )}

      <button
        onClick={() => setShowManual((s) => !s)}
        className="flex items-center gap-1.5 text-sm font-medium text-indigo-600 mb-4"
      >
        <Plus size={15} /> Add a manual FAQ entry instead
      </button>

      {showManual && (
        <div className="bg-white rounded-xl2 border border-black/5 p-5 mb-6 space-y-3">
          <input
            value={manualTitle}
            onChange={(e) => setManualTitle(e.target.value)}
            placeholder="Label (e.g. 'Shipping policy')"
            className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-black/10 outline-none focus:border-indigo-500"
          />
          <textarea
            value={manualContent}
            onChange={(e) => setManualContent(e.target.value)}
            placeholder="Paste your FAQ, policy, or product info here…"
            rows={6}
            className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-black/10 outline-none focus:border-indigo-500 resize-none"
          />
          <button
            onClick={addManual}
            className="text-sm font-medium text-white bg-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Save entry
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl2 border border-black/5 shadow-soft">
        <div className="px-6 py-4 border-b border-black/5">
          <h2 className="font-medium text-ink">
            Sources {!loading && <span className="text-slate-450 font-normal">({docs.length})</span>}
          </h2>
        </div>
        {loading ? (
          <div className="px-6 py-10 text-center text-sm text-slate-450">Loading…</div>
        ) : docs.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-450">
            No sources yet — your agent has nothing to answer from. Add one above.
          </div>
        ) : (
          <ul className="divide-y divide-black/5">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center justify-between px-6 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText size={16} className="text-slate-450 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{d.filename}</p>
                    <p className="text-xs text-slate-450">
                      {d.char_count.toLocaleString()} characters · added{" "}
                      {new Date(d.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => remove(d.id)}
                  aria-label={`Delete ${d.filename}`}
                  className="text-slate-450 hover:text-coral transition-colors shrink-0"
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

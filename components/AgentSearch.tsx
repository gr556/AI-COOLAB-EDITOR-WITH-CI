
"use client";

import { useState } from "react";

export function AgentSearch({ onInsert }: { onInsert: (text: string)=>void }) {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>("");

  async function run() {
    if (!q.trim()) return;
    setLoading(true);
    setResult("");
    try {
      const r = await fetch("/api/agent/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q })
      });
      const data = await r.json();
      setResult(data.summary || "No summary.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-2 space-y-2">
      <div className="flex gap-2">
        <input
          className="flex-1 border rounded-lg px-3 py-2 text-sm"
          placeholder='e.g., "Latest on Next.js 15"'
          value={q}
          onChange={(e)=> setQ(e.target.value)}
          onKeyDown={(e)=> e.key === "Enter" && run()}
        />
        <button className="px-3 py-2 text-sm border rounded-lg" onClick={run} disabled={loading}>
          {loading ? "Searching…" : "Search"}
        </button>
      </div>
      {result && (
        <div className="text-xs bg-white border rounded-lg p-2">
          <div className="font-medium text-gray-700 mb-1">Agent Summary</div>
          <div className="whitespace-pre-wrap">{result}</div>
          <div className="pt-2">
            <button className="text-xs underline" onClick={()=> onInsert(result)}>Insert into editor</button>
          </div>
        </div>
      )}
    </div>
  );
}


import { NextRequest } from "next/server";

async function duckduckgo(query: string) {
  const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) return null;
  const data = await res.json();
  return data;
}

async function wikipediaSearch(query: string) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&utf8=&format=json&srsearch=${encodeURIComponent(query)}`;
  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) return null;
  const data = await res.json();
  return data;
}

function summarize(text: string, maxSentences = 4) {
  const sentences = text.split(/(?<=[.!?])\s+/).slice(0, maxSentences);
  return sentences.join(" ");
}

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();
    const q = String(query || "").trim();
    if (!q) return new Response(JSON.stringify({ error: "Missing query" }), { status: 400 });

    // Try DuckDuckGo Instant Answer
    const ddg = await duckduckgo(q);
    let raw = "";
    if (ddg) {
      if (ddg.AbstractText) raw = ddg.AbstractText;
      else if (Array.isArray(ddg.RelatedTopics) && ddg.RelatedTopics[0]?.Text) raw = ddg.RelatedTopics.map((t:any)=>t.Text).slice(0,5).join(" ");
    }

    // Fallback to Wikipedia search
    if (!raw) {
      const wiki = await wikipediaSearch(q);
      if (wiki?.query?.search?.length) {
        raw = wiki.query.search.map((s:any)=> s.snippet?.replace(/<[^>]+>/g, "")).slice(0,3).join(". ");
      }
    }

    if (!raw) {
      return new Response(JSON.stringify({ summary: "No results found." }), { status: 200 });
    }

    const summary = summarize(raw, 5);
    return new Response(JSON.stringify({ summary }), { status: 200 });
  } catch (e:any) {
    return new Response(JSON.stringify({ error: e.message || String(e) }), { status: 500 });
  }
}
